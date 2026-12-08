package com.trackinglab.trackingpixel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.trackinglab.run.RunStores;
import com.trackinglab.run.RunTesting;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import jakarta.servlet.http.Cookie;
import java.time.Clock;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

class TrackingPixelControllerTest {

    private static final String RUNS = "/api/experiments/tracking-pixel/runs";

    private final RunStores stores = RunTesting.stores(new FakeTicker());
    private final TrackingPixelService service =
            new TrackingPixelService(stores, new KeyedHasher(), SiteTesting.sites(), Clock.systemUTC());
    private final MockMvc mvc = SiteTesting.mockMvc(
            new TrackingPixelController(service), new TrackingPixelTrackerController(service, stores));

    private String start() throws Exception {
        MvcResult result = mvc.perform(post(RUNS).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.runId");
    }

    private MvcResult pixel(String runId, String referer, Cookie cookie) throws Exception {
        var request = get("/pixel.gif").param("run", runId).header("Host", "tracker.localhost");
        if (referer != null) {
            request.header("Referer", referer);
        }
        if (cookie != null) {
            request.cookie(cookie);
        }
        return mvc.perform(request)
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/gif"))
                .andExpect(header().string("Cache-Control", "no-store"))
                .andReturn();
    }

    @Test
    void startAnswersWithARunAndThePixelAddress() throws Exception {
        mvc.perform(post(RUNS).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.runId").isString())
                .andExpect(jsonPath("$.pixelUrl").value(startsWith("https://tracker.localhost/pixel.gif?run=")));
    }

    @Test
    void finishAnswersOnceWithTheResult() throws Exception {
        String runId = start();
        pixel(runId, "https://lab.localhost/", null);
        mvc.perform(delete(RUNS + "/" + runId).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.requests").value(1))
                .andExpect(jsonPath("$.seenOn").value("lab"))
                .andExpect(jsonPath("$.firstSeenAt").isString())
                .andExpect(jsonPath("$.sameAddress").value(true))
                .andExpect(jsonPath("$.cookieReturned").value(false));
        mvc.perform(delete(RUNS + "/" + runId).header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void aRunNobodySawLeavesOutSiteAndTime() throws Exception {
        MvcResult result = mvc.perform(delete(RUNS + "/" + start()).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(result.getResponse().getContentAsString()).doesNotContain("seenOn", "firstSeenAt");
    }

    @Test
    void anUnknownRunIsNotFound() throws Exception {
        mvc.perform(delete(RUNS + "/k3f9Qw2LxT0aBc8dEfGhIj").header("Host", "lab.localhost"))
                .andExpect(status().isNotFound());
        mvc.perform(delete(RUNS + "/x").header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void theLabApiIsNotReachableOnTheTrackerHost() throws Exception {
        mvc.perform(post(RUNS).header("Host", "tracker.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void aLiveRunFromTheLabGetsTheImageAndACookie() throws Exception {
        String setCookie = pixel(start(), "https://lab.localhost/", null).getResponse().getHeader("Set-Cookie");
        assertThat(setCookie)
                .matches("^pixel_id=[A-Za-z0-9_-]{22}; Path=/pixel.gif; Max-Age=3600; Expires=.*; Secure; HttpOnly; SameSite=None$");
    }

    @Test
    void aReturnedCookieIsNotSetAgain() throws Exception {
        String runId = start();
        String number = pixel(runId, "https://lab.localhost/", null)
                .getResponse()
                .getHeader("Set-Cookie")
                .substring(9, 31);
        MvcResult second = pixel(runId, "https://lab.localhost/", new Cookie("pixel_id", number));
        assertThat(second.getResponse().getHeader("Set-Cookie")).isNull();
    }

    @Test
    void withoutARunItIsAPlainImage() throws Exception {
        assertThat(mvc.perform(get("/pixel.gif").header("Host", "tracker.localhost"))
                        .andExpect(status().isOk())
                        .andExpect(content().contentType("image/gif"))
                        .andReturn()
                        .getResponse()
                        .getHeader("Set-Cookie"))
                .isNull();
        assertThat(pixel("x", "https://lab.localhost/", null).getResponse().getHeader("Set-Cookie")).isNull();
        assertThat(pixel("k3f9Qw2LxT0aBc8dEfGhIj", "https://lab.localhost/", null)
                        .getResponse()
                        .getHeader("Set-Cookie"))
                .isNull();
        assertThat(pixel(start(), null, null).getResponse().getHeader("Set-Cookie")).isNull();
    }

    @Test
    void thePixelIsNotServedOnTheNewsSiteOrTheLab() throws Exception {
        mvc.perform(get("/pixel.gif").header("Host", "news.localhost")).andExpect(status().isNotFound());
        mvc.perform(get("/pixel.gif").header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }
}
