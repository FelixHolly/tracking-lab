package com.trackinglab.publisher;

import com.trackinglab.site.SiteRole;
import com.trackinglab.site.Sites;
import org.springframework.stereotype.Component;

@Component
public class TripLinks {

    private final Sites sites;

    TripLinks(Sites sites) {
        this.sites = sites;
    }

    public TripStart start(String technique, String runId, String language) {
        return new TripStart(runId, stop(SiteRole.NEWS, "/article", technique, runId, language));
    }

    String shop(String technique, String runId, String language) {
        return stop(SiteRole.SHOP, "/product", technique, runId, language);
    }

    String lab(String technique, String runId, String language) {
        return sites.origin(SiteRole.LAB) + "/" + language(language) + "/lab/" + technique + "?run=" + runId;
    }

    public static String language(String requested) {
        return "de".equals(requested) ? "de" : "en";
    }

    private String stop(SiteRole site, String path, String technique, String runId, String language) {
        return sites.origin(site) + path + "?technique=" + technique + "&run=" + runId + "&lang=" + language(language);
    }
}
