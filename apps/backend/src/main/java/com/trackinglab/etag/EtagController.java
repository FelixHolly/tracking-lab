package com.trackinglab.etag;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.LAB)
@RestController
@RequestMapping("/api/experiments/etag")
class EtagController {

    private static final CacheControl REVALIDATE_EVERY_TIME = CacheControl.noCache().cachePrivate();

    private final EtagService service;

    EtagController(EtagService service) {
        this.service = service;
    }

    @GetMapping("/resource")
    ResponseEntity<EtagResource> resource(
            @RequestHeader(value = HttpHeaders.IF_NONE_MATCH, required = false) String ifNoneMatch) {
        EtagExchange exchange = service.exchange(ifNoneMatch);
        ResponseEntity.BodyBuilder response = ResponseEntity.status(
                        exchange.notModified() ? HttpStatus.NOT_MODIFIED : HttpStatus.OK)
                .eTag("\"" + exchange.token() + "\"")
                .cacheControl(REVALIDATE_EVERY_TIME);
        return exchange.notModified() ? response.build() : response.body(new EtagResource(exchange.token()));
    }

    @GetMapping("/sightings")
    ResponseEntity<EtagSighting> sightings(@RequestParam(required = false) String token) {
        return service.sighting(token)
                .map(sighting -> ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(sighting))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/sightings")
    ResponseEntity<Void> forget(@RequestParam(required = false) String token) {
        service.forget(token);
        return ResponseEntity.noContent().header("Clear-Site-Data", "\"cache\"").build();
    }
}
