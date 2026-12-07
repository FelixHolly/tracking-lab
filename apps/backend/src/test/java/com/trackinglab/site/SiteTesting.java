package com.trackinglab.site;

import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

public final class SiteTesting {

    private SiteTesting() {}

    public static MockMvc mockMvc(Object... controllers) {
        SitesProperties sites = new SitesProperties("lab.test", "news.test", "shop.test", "tracker.test");
        return MockMvcBuilders.standaloneSetup(controllers)
                .addFilters(new SiteRoleFilter(new SiteRoleResolver(sites)))
                .addInterceptors(new SiteRoleInterceptor())
                .build();
    }
}
