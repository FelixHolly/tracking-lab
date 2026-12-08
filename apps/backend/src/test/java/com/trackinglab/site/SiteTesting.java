package com.trackinglab.site;

import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

public final class SiteTesting {

    private SiteTesting() {}

    private static final SitesProperties SITES =
            new SitesProperties("lab.localhost", "news.localhost", "shop.localhost", "tracker.localhost");

    public static Sites sites() {
        return new Sites(SITES, new SiteRoleResolver(SITES));
    }

    public static SitePages pages() {
        return new SitePages(sites(), new SiteNameProperties("Tracking Lab"));
    }

    public static MockMvc mockMvc(Object... controllers) {
        return MockMvcBuilders.standaloneSetup(controllers)
                .addFilters(new SiteRoleFilter(new SiteRoleResolver(SITES)))
                .addInterceptors(new SiteRoleInterceptor())
                .build();
    }
}
