package com.trackinglab.trackingpixel;

import com.trackinglab.run.RunStores;
import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import com.trackinglab.tracker.TrackerReplies;
import jakarta.servlet.http.HttpServletRequest;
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
class TrackingPixelTrackerController {

    private static final String PATH = "/pixel.gif";
    private static final String COOKIE = "pixel_id";

    private final TrackingPixelService service;
    private final Duration lifetime;

    TrackingPixelTrackerController(TrackingPixelService service, RunStores stores) {
        this.service = service;
        this.lifetime = stores.lifetime();
    }

    @GetMapping(PATH)
    ResponseEntity<byte[]> pixel(
            @RequestParam(name = "run", required = false) String runId,
            @RequestHeader(value = HttpHeaders.REFERER, required = false) String referer,
            @CookieValue(name = COOKIE, required = false) String presented,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent,
            HttpServletRequest request) {
        return TrackerReplies.pixel(service.seen(runId, referer, presented, request.getRemoteAddr(), userAgent)
                .map(number -> TrackerReplies.cookie(COOKIE, number, PATH, lifetime))
                .orElse(null));
    }
}
