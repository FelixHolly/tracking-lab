package com.trackinglab.thirdpartycookie;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.trackinglab.publisher.PublisherTesting;
import com.trackinglab.run.RunStores;
import com.trackinglab.run.RunTesting;
import com.trackinglab.site.SitePages;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

class ThirdPartyCookieControllerTest {

    private static final String RUNS = "/api/experiments/third-party-cookie/runs";
    private static final String SEEN = "/third-party-cookie/seen.gif";

    private final RunStores stores = RunTesting.stores(new FakeTicker());
    private final ThirdPartyCookieService service =
            new ThirdPartyCookieService(stores, new KeyedHasher(), SiteTesting.sites(), PublisherTesting.links());
    private final MockMvc mvc = SiteTesting.mockMvc(
            new ThirdPartyCookieController(service), new ThirdPartyCookieTrackerController(service, stores));

    private String start(String lang) throws Exception {
        MvcResult result = mvc.perform(post(RUNS).param("lang", lang).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.runId");
    }

    private String seen(String runId, String referer, String cookie) throws Exception {
        var request = get(SEEN).param("run", runId).param("n", "1").header("Host", "tracker.localhost");
        if (referer != null) {
            request.header("Referer", referer);
        }
        if (cookie != null) {
            request.cookie(new Cookie("tracker_id", cookie));
        }
        return mvc.perform(request)
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/gif"))
                .andReturn()
                .getResponse()
                .getHeader("Set-Cookie");
    }

    @Test
    void startAnswersWithARunAndTheNewsArticle() throws Exception {
        mvc.perform(post(RUNS).param("lang", "de").header("Host", "lab.localhost"))
                .andExpect(jsonPath("$.tripUrl").value(matchesPattern(
                        "^https://news\\.localhost/article\\?technique=third-party-cookie&run=[A-Za-z0-9_-]{22}&lang=de$")));
        mvc.perform(post(RUNS).param("lang", "\"><script>").header("Host", "lab.localhost"))
                .andExpect(jsonPath("$.tripUrl").value(endsWith("&lang=en")));
        mvc.perform(post(RUNS).header("Host", "lab.localhost"))
                .andExpect(jsonPath("$.tripUrl").value(endsWith("&lang=en")));
    }

    @Test
    void aNewStartTakesThePreviousRunAlong() throws Exception {
        String first = start("en");
        mvc.perform(post(RUNS).param("previous", first).header("Host", "lab.localhost")).andExpect(status().isOk());
        mvc.perform(delete(RUNS + "/" + first).header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void finishAnswersOnceWithTheVerdict() throws Exception {
        String runId = start("en");
        String cookie = seen(runId, "https://news.localhost/", null).substring(11, 33);
        seen(runId, "https://shop.localhost/", cookie);
        mvc.perform(delete(RUNS + "/" + runId).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.verdict").value("linked"))
                .andExpect(jsonPath("$.newsRequests").value(1))
                .andExpect(jsonPath("$.shopRequests").value(1));
        mvc.perform(delete(RUNS + "/" + runId).header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void anUnknownRunIsNotFound() throws Exception {
        mvc.perform(delete(RUNS + "/k3f9Qw2LxT0aBc8dEfGhIj").header("Host", "lab.localhost"))
                .andExpect(status().isNotFound());
    }

    @Test
    void theLabApiIsNotReachableOnTheTrackerHost() throws Exception {
        mvc.perform(post(RUNS).header("Host", "tracker.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void theScriptIsServedAsJavaScript() throws Exception {
        mvc.perform(get("/third-party-cookie.js").header("Host", "tracker.localhost"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("text/javascript;charset=UTF-8"))
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(content().string(SitePages.read("tracker/third-party-cookie.js")));
    }

    @Test
    void aLiveRunFromAPublisherPageGetsACookie() throws Exception {
        assertThat(seen(start("en"), "https://news.localhost/", null))
                .matches("^tracker_id=[A-Za-z0-9_-]{22}; Path=/third-party-cookie/seen.gif; Max-Age=3600; Expires=.*; Secure; HttpOnly; SameSite=None$");
    }

    @Test
    void aReturnedCookieIsNotSetAgain() throws Exception {
        String runId = start("en");
        String cookie = seen(runId, "https://news.localhost/", null).substring(11, 33);
        assertThat(seen(runId, "https://news.localhost/", cookie)).isNull();
    }

    @Test
    void withoutARunOrFromAnotherPageItIsAPlainImage() throws Exception {
        assertThat(seen("k3f9Qw2LxT0aBc8dEfGhIj", "https://news.localhost/", null)).isNull();
        assertThat(seen("x", "https://news.localhost/", null)).isNull();
        String runId = start("en");
        assertThat(seen(runId, null, null)).isNull();
        assertThat(seen(runId, "https://lab.localhost/", null)).isNull();
        assertThat(seen(runId, "https://example.org/", null)).isNull();
        mvc.perform(get(SEEN).header("Host", "tracker.localhost")).andExpect(status().isOk());
    }

    @Test
    void theTrackerPathsAreNotServedOnTheNewsSite() throws Exception {
        mvc.perform(get(SEEN).header("Host", "news.localhost")).andExpect(status().isNotFound());
        mvc.perform(get("/third-party-cookie.js").header("Host", "news.localhost")).andExpect(status().isNotFound());
    }
}
