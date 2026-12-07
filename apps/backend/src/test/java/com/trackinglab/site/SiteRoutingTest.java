package com.trackinglab.site;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static org.hamcrest.Matchers.containsString;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

class SiteRoutingTest {

    private static final String[] ALL_HOSTS = {"lab.test", "news.test", "shop.test", "tracker.test"};

    private MockMvc mvc;

    @OnSite(SiteRole.LAB)
    @RestController
    static class LabProbe {
        @GetMapping("/probe/lab")
        String probe() {
            return "lab";
        }
    }

    @RestController
    static class BareProbe {
        @GetMapping("/probe/bare")
        String probe() {
            return "bare";
        }
    }

    @BeforeEach
    void setUp() {
        SitesProperties sites = new SitesProperties("lab.test", "news.test", "shop.test", "tracker.test");
        mvc = MockMvcBuilders.standaloneSetup(
                        new LabProbe(),
                        new BareProbe(),
                        new SiteHomeController(sites, new SiteNameProperties("Tracking Lab")))
                .addFilters(new SiteRoleFilter(new SiteRoleResolver(sites)))
                .addInterceptors(new SiteRoleInterceptor())
                .build();
    }

    @Test
    void unknownHostIsMisdirected() throws Exception {
        mvc.perform(get("/probe/lab").header("Host", "evil.example"))
                .andExpect(status().isMisdirectedRequest())
                .andExpect(content().string(""));
    }

    @Test
    void labEndpointIsNotFoundOnOtherHosts() throws Exception {
        mvc.perform(get("/probe/lab").header("Host", "lab.test")).andExpect(status().isOk());
        for (String host : new String[] {"tracker.test", "news.test", "shop.test"}) {
            mvc.perform(get("/probe/lab").header("Host", host)).andExpect(status().isNotFound());
        }
    }

    @Test
    void controllerWithoutAnnotationIsUnreachable() throws Exception {
        for (String host : ALL_HOSTS) {
            mvc.perform(get("/probe/bare").header("Host", host)).andExpect(status().isNotFound());
        }
    }

    @Test
    void demoSiteHomeNamesItsRole() throws Exception {
        mvc.perform(get("/").header("Host", "tracker.test"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("plays the tracker")))
                .andExpect(content().string(containsString("Tracking Lab")))
                .andExpect(content().string(containsString("https://lab.test")))
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().doesNotExist("Set-Cookie"));
        mvc.perform(get("/").header("Host", "news.test"))
                .andExpect(content().string(containsString("plays a news site")));
        mvc.perform(get("/").header("Host", "shop.test"))
                .andExpect(content().string(containsString("plays a shop")));
        mvc.perform(get("/").header("Host", "lab.test")).andExpect(status().isNotFound());
    }

    @Test
    void otherPathsOnDemoHostsAreNotFound() throws Exception {
        for (String path : new String[] {"/anything", "/api/experiments/etag/resource"}) {
            mvc.perform(get(path).header("Host", "tracker.test"))
                    .andExpect(status().isNotFound())
                    .andExpect(header().doesNotExist("Set-Cookie"));
        }
    }
}
