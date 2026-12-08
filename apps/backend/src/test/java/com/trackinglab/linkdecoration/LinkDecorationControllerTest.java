package com.trackinglab.linkdecoration;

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
import com.trackinglab.run.RunTesting;
import com.trackinglab.site.SitePages;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;

class LinkDecorationControllerTest {

    private static final String RUNS = "/api/experiments/link-decoration/runs";
    private static final String SEEN = "/link-decoration/seen.gif";
    private static final String NUMBER = "k3f9Qw2LxT0aBc8dEfGhIj";

    private final LinkDecorationService service = new LinkDecorationService(
            RunTesting.stores(new FakeTicker()), new KeyedHasher(), SiteTesting.sites(), PublisherTesting.links());
    private final MockMvc mvc = SiteTesting.mockMvc(
            new LinkDecorationController(service), new LinkDecorationTrackerController(service));

    private String start() throws Exception {
        return JsonPath.read(
                mvc.perform(post(RUNS).header("Host", "lab.localhost"))
                        .andExpect(status().isOk())
                        .andExpect(header().string("Cache-Control", "no-store"))
                        .andReturn()
                        .getResponse()
                        .getContentAsString(),
                "$.runId");
    }

    @Test
    void startAnswersWithARunAndTheNewsArticle() throws Exception {
        mvc.perform(post(RUNS).param("lang", "de").header("Host", "lab.localhost"))
                .andExpect(jsonPath("$.tripUrl").value(matchesPattern(
                        "^https://news\\.localhost/article\\?technique=link-decoration&run=[A-Za-z0-9_-]{22}&lang=de$")));
    }

    @Test
    void theTripIsReportedAndCollectedOnce() throws Exception {
        String runId = start();
        mvc.perform(get(SEEN)
                        .param("run", runId)
                        .param("sent", NUMBER)
                        .header("Host", "tracker.localhost")
                        .header("Referer", "https://news.localhost/"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/gif"))
                .andExpect(header().doesNotExist("Set-Cookie"));
        mvc.perform(get(SEEN)
                        .param("run", runId)
                        .param("known", "")
                        .param("unknown", NUMBER)
                        .header("Host", "tracker.localhost")
                        .header("Referer", "https://shop.localhost/"))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("Set-Cookie"));
        mvc.perform(delete(RUNS + "/" + runId).header("Host", "lab.localhost"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verdict").value("only-unknown-arrived"))
                .andExpect(jsonPath("$.newsReports").value(1))
                .andExpect(jsonPath("$.shopReports").value(1));
        mvc.perform(delete(RUNS + "/" + runId).header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void aNewStartTakesThePreviousRunAlong() throws Exception {
        String first = start();
        mvc.perform(post(RUNS).param("previous", first).header("Host", "lab.localhost")).andExpect(status().isOk());
        mvc.perform(delete(RUNS + "/" + first).header("Host", "lab.localhost")).andExpect(status().isNotFound());
    }

    @Test
    void withoutARunItIsAPlainImage() throws Exception {
        mvc.perform(get(SEEN).header("Host", "tracker.localhost"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/gif"))
                .andExpect(header().doesNotExist("Set-Cookie"));
        mvc.perform(get(SEEN).param("run", "x").param("sent", "<script>").header("Host", "tracker.localhost"))
                .andExpect(status().isOk());
    }

    @Test
    void theScriptIsServedAsJavaScript() throws Exception {
        mvc.perform(get("/link-decoration.js").header("Host", "tracker.localhost"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("text/javascript;charset=UTF-8"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andExpect(content().string(SitePages.read("tracker/link-decoration.js")));
    }

    @Test
    void eachPathIsServedOnItsOwnSiteOnly() throws Exception {
        mvc.perform(post(RUNS).header("Host", "tracker.localhost")).andExpect(status().isNotFound());
        mvc.perform(get(SEEN).header("Host", "shop.localhost")).andExpect(status().isNotFound());
        mvc.perform(get("/link-decoration.js").header("Host", "shop.localhost")).andExpect(status().isNotFound());
    }
}
