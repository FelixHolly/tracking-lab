package com.trackinglab.linkdecoration;

import com.trackinglab.publisher.TripStart;
import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.LAB)
@RestController
@RequestMapping("/api/experiments/link-decoration/runs")
class LinkDecorationController {

    private final LinkDecorationService service;

    LinkDecorationController(LinkDecorationService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<TripStart> start(
            @RequestParam(required = false) String previous,
            @RequestParam(name = "lang", required = false) String language) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.start(previous, language));
    }

    @DeleteMapping("/{runId}")
    ResponseEntity<DecorationResult> finish(@PathVariable String runId) {
        return service.finish(runId)
                .map(result -> ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(result))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
