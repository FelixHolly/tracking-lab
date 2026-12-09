package com.trackinglab.canvasfingerprint;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.LAB)
@RestController
@RequestMapping("/api/experiments/canvas-fingerprint/sightings")
class CanvasFingerprintController {

    private final CanvasFingerprintService service;

    CanvasFingerprintController(CanvasFingerprintService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<CanvasAnswer> seen(@RequestBody CanvasPicture picture) {
        return service.seen(picture.fingerprint())
                .map(answer ->
                        ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(answer))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @DeleteMapping
    ResponseEntity<Void> forget(
            @RequestParam(required = false) String fingerprint,
            @RequestParam(required = false) String since,
            @RequestParam(required = false) String sightings) {
        service.forget(fingerprint, number(since), Math.clamp(number(sightings), 0, Integer.MAX_VALUE));
        return ResponseEntity.noContent().build();
    }

    private static long number(String value) {
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException notANumber) {
            return 0;
        }
    }
}
