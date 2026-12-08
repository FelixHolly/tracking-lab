package com.trackinglab.linkdecoration;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import com.trackinglab.tracker.TrackerReplies;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.TRACKER)
@RestController
class LinkDecorationTrackerController {

    private final LinkDecorationService service;

    LinkDecorationTrackerController(LinkDecorationService service) {
        this.service = service;
    }

    @GetMapping("/link-decoration.js")
    ResponseEntity<String> script() {
        return TrackerReplies.script("link-decoration");
    }

    @GetMapping("/link-decoration/seen.gif")
    ResponseEntity<byte[]> seen(
            @RequestParam(name = "run", required = false) String runId,
            @RequestHeader(value = HttpHeaders.REFERER, required = false) String referer,
            @RequestParam(required = false) String sent,
            @RequestParam(required = false) String known,
            @RequestParam(required = false) String unknown) {
        service.reported(runId, referer, sent, known, unknown);
        return TrackerReplies.pixel(null);
    }
}
