package com.trackinglab.linkdecoration;

import com.trackinglab.publisher.TripLinks;
import com.trackinglab.publisher.TripStart;
import com.trackinglab.publisher.TripTechnique;
import com.trackinglab.run.RunStore;
import com.trackinglab.run.RunStores;
import com.trackinglab.site.SiteRole;
import com.trackinglab.site.Sites;
import com.trackinglab.store.Identifiers;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.util.Optional;
import org.springframework.stereotype.Service;

/**
 * The tracker's side of the trip, this time without a cookie of its own. Its script wrote a
 * number into the link on the first site. If the same number is reported from the second
 * site, the tracker has connected the two visits.
 */
@Service
class LinkDecorationService implements TripTechnique {

    private static final String ID = "link-decoration";

    private final RunStore<DecoratedTrip> runs;
    private final KeyedHasher hasher;
    private final Sites sites;
    private final TripLinks links;

    LinkDecorationService(RunStores stores, KeyedHasher hasher, Sites sites, TripLinks links) {
        this.runs = stores.create(DecoratedTrip.class);
        this.hasher = hasher;
        this.sites = sites;
        this.links = links;
    }

    @Override
    public String id() {
        return ID;
    }

    @Override
    public boolean isLive(String runId) {
        return runs.find(runId).isPresent();
    }

    TripStart start(String previousRunId, String language) {
        String runId = runs.start(previousRunId, () -> new DecoratedTrip(0, null, 0, false, false));
        return links.start(ID, runId, language);
    }

    /**
     * Called when the tracker's script reports from a page. On the first site it reports the
     * number it put into the link; on the second, the numbers it found in the address.
     */
    void reported(String runId, String referer, String sent, String known, String unknown) {
        Optional<SiteRole> site = sites.roleOfReferrer(referer);
        if (site.filter(SiteRole.NEWS::equals).isPresent()) {
            runs.update(runId, trip -> new DecoratedTrip(
                    trip.newsReports() + 1,
                    Identifiers.isIdentifier(sent) ? hasher.hash(sent) : trip.sent(),
                    trip.shopReports(),
                    trip.knownArrived(),
                    trip.unknownArrived()));
        } else if (site.filter(SiteRole.SHOP::equals).isPresent()) {
            runs.update(runId, trip -> new DecoratedTrip(
                    trip.newsReports(),
                    trip.sent(),
                    trip.shopReports() + 1,
                    trip.knownArrived() || matches(known, trip.sent()),
                    trip.unknownArrived() || matches(unknown, trip.sent())));
        }
    }

    Optional<DecorationResult> finish(String runId) {
        return runs.finish(runId)
                .map(trip -> new DecorationResult(verdict(trip), trip.newsReports(), trip.shopReports()));
    }

    private boolean matches(String arrived, KeyedHash sent) {
        return sent != null && Identifiers.isIdentifier(arrived) && hasher.hash(arrived).equals(sent);
    }

    private static String verdict(DecoratedTrip trip) {
        if (trip.newsReports() == 0 && trip.shopReports() == 0) {
            return "tracker-blocked";
        }
        if (trip.newsReports() == 0 || trip.shopReports() == 0 || trip.sent() == null) {
            return "unclear";
        }
        if (trip.knownArrived() && trip.unknownArrived()) {
            return "both-arrived";
        }
        if (trip.unknownArrived()) {
            return "only-unknown-arrived";
        }
        return trip.knownArrived() ? "only-known-arrived" : "stripped";
    }
}
