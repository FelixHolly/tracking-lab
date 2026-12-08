package com.trackinglab.thirdpartycookie;

import com.trackinglab.run.RunStores;
import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import com.trackinglab.tracker.TrackerReplies;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.TRACKER)
@RestController
class ThirdPartyCookieTrackerController {

    private static final String SEEN = "/third-party-cookie/seen.gif";
    private static final String COOKIE = "tracker_id";

    private final ThirdPartyCookieService service;
    private final Duration lifetime;

    ThirdPartyCookieTrackerController(ThirdPartyCookieService service, RunStores stores) {
        this.service = service;
        this.lifetime = stores.lifetime();
    }

    @GetMapping("/third-party-cookie.js")
    ResponseEntity<String> script() {
        return TrackerReplies.script("third-party-cookie");
    }

    @GetMapping(SEEN)
    ResponseEntity<byte[]> seen(
            @RequestParam(name = "run", required = false) String runId,
            @RequestHeader(value = HttpHeaders.REFERER, required = false) String referer,
            @CookieValue(name = COOKIE, required = false) String presented) {
        return TrackerReplies.pixel(service.seen(runId, referer, presented)
                .map(number -> TrackerReplies.cookie(COOKIE, number, SEEN, lifetime))
                .orElse(null));
    }
}
