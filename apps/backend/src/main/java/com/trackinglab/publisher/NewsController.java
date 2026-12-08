package com.trackinglab.publisher;

import com.trackinglab.site.OnSite;
import com.trackinglab.site.SiteRole;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@OnSite(SiteRole.NEWS)
@RestController
class NewsController {

    private final PublisherPages pages;

    NewsController(PublisherPages pages) {
        this.pages = pages;
    }

    @GetMapping("/article")
    ResponseEntity<String> article(
            @RequestParam(required = false) String technique,
            @RequestParam(name = "run", required = false) String runId,
            @RequestParam(name = "lang", required = false) String language) {
        return pages.reply(SiteRole.NEWS, technique, runId, language);
    }
}
