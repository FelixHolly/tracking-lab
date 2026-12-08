package com.trackinglab.thirdpartycookie;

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
 * The tracker's side of the trip. Two different sites load it, and it keeps one cookie on its own
 * domain. The same cookie on both sites tells the tracker that both visits belong to one person.
 */
@Service
class ThirdPartyCookieService implements TripTechnique {

    private static final String ID = "third-party-cookie";

    private final RunStore<CookieTrip> runs;
    private final KeyedHasher hasher;
    private final Sites sites;
    private final TripLinks links;

    ThirdPartyCookieService(RunStores stores, KeyedHasher hasher, Sites sites, TripLinks links) {
        this.runs = stores.create(CookieTrip.class);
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
        String runId = runs.start(previousRunId, () -> new CookieTrip(SiteSighting.NONE, SiteSighting.NONE));
        return links.start(ID, runId, language);
    }

    /**
     * Called for every request the tracker's script sends from a page. Answers with a new
     * cookie number when the tracker wants to set one.
     */
    Optional<String> seen(String runId, String referer, String presentedCookie) {
        Optional<SiteRole> site = sites.roleOfReferrer(referer)
                .filter(role -> role == SiteRole.NEWS || role == SiteRole.SHOP);
        if (site.isEmpty()) {
            return Optional.empty();
        }
        boolean onNews = site.get() == SiteRole.NEWS;
        KeyedHash presented = Identifiers.isIdentifier(presentedCookie) ? hasher.hash(presentedCookie) : null;
        String offered = Identifiers.random();
        KeyedHash offeredHash = hasher.hash(offered);
        return runs.update(runId, trip -> onNews
                        ? new CookieTrip(counted(trip.news(), presented, offeredHash), trip.shop())
                        : new CookieTrip(trip.news(), counted(trip.shop(), presented, offeredHash)))
                .map(trip -> onNews ? trip.news() : trip.shop())
                .filter(sighting -> presented == null && offeredHash.equals(sighting.issued()))
                .map(sighting -> offered);
    }

    Optional<CookieTripResult> finish(String runId) {
        return runs.finish(runId)
                .map(trip -> new CookieTripResult(
                        verdict(trip.news(), trip.shop()), trip.news().requests(), trip.shop().requests()));
    }

    private static SiteSighting counted(SiteSighting seen, KeyedHash presented, KeyedHash offered) {
        int requests = seen.requests() + 1;
        if (presented != null) {
            return new SiteSighting(requests, seen.issued(), presented);
        }
        // No cookie came along: hand one out, unless this page already got one and did not bring it back.
        return new SiteSighting(requests, seen.issued() == null ? offered : seen.issued(), seen.arrived());
    }

    private static String verdict(SiteSighting news, SiteSighting shop) {
        if (news.requests() == 0 && shop.requests() == 0) {
            return "tracker-blocked";
        }
        if (news.requests() == 0 || shop.requests() == 0) {
            return "unclear";
        }
        if (shop.arrived() != null) {
            // The shop showed a cookie. The same one as on the news site means one jar for all sites.
            if (shop.arrived().equals(news.arrived()) || shop.arrived().equals(news.issued())) {
                return "linked";
            }
            // A different one only counts once the news site's own cookie is known to have been kept.
            return news.arrived() != null ? "kept-apart" : "unclear";
        }
        // Two requests on the shop and still no cookie, and none came back on the news site either.
        return shop.requests() >= 2 && news.arrived() == null ? "not-accepted" : "unclear";
    }
}
