package com.trackinglab.site;

import java.nio.charset.StandardCharsets;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RestController;

@OnSite({SiteRole.NEWS, SiteRole.SHOP, SiteRole.TRACKER})
@RestController
class SiteHomeController {

    private static final MediaType HTML = new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8);

    private final SitePages pages;

    SiteHomeController(SitePages pages) {
        this.pages = pages;
    }

    @GetMapping("/")
    ResponseEntity<String> home(@RequestAttribute(SiteRoleFilter.ROLE_ATTRIBUTE) SiteRole role) {
        return ResponseEntity.ok()
                .contentType(HTML)
                .cacheControl(CacheControl.noStore())
                .body(pages.explanation(role));
    }
}
