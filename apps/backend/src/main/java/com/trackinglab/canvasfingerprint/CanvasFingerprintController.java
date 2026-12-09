package com.trackinglab.canvasfingerprint;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import java.util.OptionalInt;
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
        OptionalInt seenBefore = service.seen(picture.fingerprint());
        return seenBefore.isPresent()
                ? ResponseEntity.ok()
                        .cacheControl(CacheControl.noStore())
                        .body(new CanvasAnswer(seenBefore.getAsInt()))
                : ResponseEntity.badRequest().build();
    }

    @DeleteMapping
    ResponseEntity<Void> forget(
            @RequestParam(required = false) String fingerprint, @RequestParam(required = false) String sightings) {
        service.forget(fingerprint, count(sightings));
        return ResponseEntity.noContent().build();
    }

    private static int count(String sightings) {
        try {
            return Integer.parseInt(sightings);
        } catch (NumberFormatException notANumber) {
            return 0;
        }
    }
}
