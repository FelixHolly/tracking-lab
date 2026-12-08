package com.trackinglab.trackingpixel;

import com.trackinglab.run.RunStore;
import com.trackinglab.run.RunStores;
import com.trackinglab.site.SiteRole;
import com.trackinglab.site.Sites;
import com.trackinglab.store.Identifiers;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.time.Clock;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;

/**
 * This is the tracker's side of one invisible image. The request for it tells the tracker
 * which site the visitor is on, when, from which address and with which browser.
 */
@Service
class TrackingPixelService {

    private final RunStore<PixelRun> runs;
    private final KeyedHasher hasher;
    private final Sites sites;
    private final Clock clock;

    TrackingPixelService(RunStores stores, KeyedHasher hasher, Sites sites, Clock clock) {
        this.runs = stores.create(PixelRun.class);
        this.hasher = hasher;
        this.sites = sites;
        this.clock = clock;
    }

    PixelStart start() {
        String runId = runs.start(null, () -> new PixelRun(0, null, null, false));
        return new PixelStart(runId, sites.origin(SiteRole.TRACKER) + "/pixel.gif?run=" + runId);
    }

    /**
     * Called for every request for the image. Answers with a new cookie number when the tracker
     * wants to set one. Without a run started in the lab it notes nothing and sets nothing.
     */
    Optional<String> seen(String runId, String referer, String presentedCookie, String remoteAddress, String userAgent) {
        Optional<SiteRole> site = sites.roleOfReferrer(referer).filter(SiteRole.LAB::equals);
        if (site.isEmpty()) {
            return Optional.empty();
        }
        KeyedHash presented = Identifiers.isIdentifier(presentedCookie) ? hasher.hash(presentedCookie) : null;
        String offered = Identifiers.random();
        PixelSighting sighting =
                new PixelSighting(site.get(), clock.instant(), hasher.hash(text(remoteAddress)), hasher.hash(text(userAgent)));
        return runs.update(runId, run -> counted(run, sighting, presented, hasher.hash(offered)))
                .filter(run -> presented == null && hasher.hash(offered).equals(run.cookie()))
                .map(run -> offered);
    }

    /** The lab collects the result. The tracker's note is compared with this request, then deleted. */
    Optional<PixelResult> finish(String runId, String remoteAddress, String userAgent) {
        return runs.finish(runId).map(run -> {
            PixelSighting first = run.first();
            if (first == null) {
                return new PixelResult(0, null, null, false, false, false);
            }
            return new PixelResult(
                    run.requests(),
                    first.seenOn().name().toLowerCase(Locale.ROOT),
                    first.at(),
                    first.address().equals(hasher.hash(text(remoteAddress))),
                    first.browser().equals(hasher.hash(text(userAgent))),
                    run.cookieReturned());
        });
    }

    private static PixelRun counted(PixelRun run, PixelSighting sighting, KeyedHash presented, KeyedHash offered) {
        int requests = run.requests() + 1;
        PixelSighting first = run.first() == null ? sighting : run.first();
        if (presented == null) {
            // No cookie came along: offer one, unless this run already did and the browser left it behind.
            return new PixelRun(requests, first, run.cookie() == null ? offered : run.cookie(), run.cookieReturned());
        }
        if (run.cookie() == null) {
            return new PixelRun(requests, first, presented, false);
        }
        // The same number twice: the browser kept the cookie and showed it again.
        return new PixelRun(requests, first, run.cookie(), run.cookieReturned() || presented.equals(run.cookie()));
    }

    private static String text(String value) {
        return value == null ? "" : value;
    }
}
