package com.trackinglab.trackingpixel;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.LAB)
@RestController
@RequestMapping("/api/experiments/tracking-pixel/runs")
class TrackingPixelController {

    private final TrackingPixelService service;

    TrackingPixelController(TrackingPixelService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<PixelStart> start() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.start());
    }

    @DeleteMapping("/{runId}")
    ResponseEntity<PixelResult> finish(
            @PathVariable String runId,
            HttpServletRequest request,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent) {
        return service.finish(runId, request.getRemoteAddr(), userAgent)
                .map(result -> ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(result))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
