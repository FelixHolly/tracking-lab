package com.trackinglab.publisher;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.SHOP)
@RestController
class ShopController {

    private final PublisherPages pages;

    ShopController(PublisherPages pages) {
        this.pages = pages;
    }

    @GetMapping("/product")
    ResponseEntity<String> product(
            @RequestParam(required = false) String technique,
            @RequestParam(name = "run", required = false) String runId,
            @RequestParam(name = "lang", required = false) String language) {
        return pages.reply(SiteRole.SHOP, technique, runId, language);
    }
}
