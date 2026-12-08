package com.trackinglab.publisher;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.trackinglab.site.SiteTesting;
import java.util.List;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

class PublisherControllersTest {

    private static final String LIVE = "k3f9Qw2LxT0aBc8dEfGhIj";
    private static final String TECHNIQUE = "third-party-cookie";
    private static final String EMBED = "<script src=\"https://tracker.localhost/third-party-cookie.js\"></script>";

    private final TripTechnique technique = new TripTechnique() {
        @Override
        public String id() {
            return TECHNIQUE;
        }

        @Override
        public boolean isLive(String runId) {
            return LIVE.equals(runId);
        }
    };
    private final PublisherPages pages =
            new PublisherPages(List.of(technique), new TripLinks(SiteTesting.sites()), SiteTesting.sites(), SiteTesting.pages());
    private final MockMvc mvc = SiteTesting.mockMvc(new NewsController(pages), new ShopController(pages));

    private static MockHttpServletRequestBuilder page(String host, String path, String technique, String run, String lang) {
        MockHttpServletRequestBuilder request = get(path).header("Host", host);
        if (technique != null) {
            request.param("technique", technique);
        }
        if (run != null) {
            request.param("run", run);
        }
        if (lang != null) {
            request.param("lang", lang);
        }
        return request;
    }

    private String body(MockHttpServletRequestBuilder request, int expectedStatus) throws Exception {
        return mvc.perform(request)
                .andExpect(status().is(expectedStatus))
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().doesNotExist("Set-Cookie"))
                .andReturn()
                .getResponse()
                .getContentAsString();
    }

    private static int count(String text, String part) {
        return text.split(Pattern.quote(part), -1).length - 1;
    }

    @Test
    void aLiveRunGetsTheArticleWithOneTrackerLine() throws Exception {
        String html = body(page("news.localhost", "/article", TECHNIQUE, LIVE, "en"), 200);
        assertThat(count(html, "<script")).isEqualTo(1);
        assertThat(html).contains("\n" + EMBED + "\n");
        assertThat(html).contains("&lt;script src=&quot;https://tracker.localhost/third-party-cookie.js&quot;&gt;&lt;/script&gt;");
        assertThat(html)
                .contains("id=\"to-shop\" href=\"https://shop.localhost/product?technique=third-party-cookie&amp;run="
                        + LIVE + "&amp;lang=en\"");
        assertThat(html).contains("<html lang=\"en\">", "noindex");
        assertThat(html)
                .contains("This news site belongs to Tracking Lab and exists only for the experiment you started.")
                .contains("Stop 1 of 2. It loads our demo tracker with this one line:")
                .contains("Next: follow the link to the shop in the article.")
                .contains("See the jacket in the demo shop");
        assertThat(count(html, "href=\"http")).isEqualTo(1);
        assertThat(html).doesNotContain("integrity", "{{");
    }

    @Test
    void aLiveRunGetsTheProductPageWithTheWayBack() throws Exception {
        String html = body(page("shop.localhost", "/product", TECHNIQUE, LIVE, "de"), 200);
        assertThat(count(html, "<script")).isEqualTo(1);
        assertThat(html).contains("\n" + EMBED + "\n");
        assertThat(html).contains("id=\"to-lab\" href=\"https://lab.localhost/de/lab/third-party-cookie?run=" + LIVE + "\"");
        assertThat(html).contains("<html lang=\"de\">");
        assertThat(html)
                .contains("Dieser Shop gehört zu Tracking Lab und existiert nur für das Experiment, das du gestartet hast.")
                .contains("Halt 2 von 2. Er lädt unseren Demo-Tracker mit dieser einen Zeile:")
                .contains("Zurück zum Labor: Sieh dir an, was der Tracker erfahren hat");
        assertThat(html).doesNotContain("{{");
    }

    @Test
    void germanIsServedForLangDe() throws Exception {
        String html = body(page("news.localhost", "/article", TECHNIQUE, LIVE, "de"), 200);
        assertThat(html).contains("<html lang=\"de\">", "&amp;lang=de\"");
        assertThat(html)
                .contains("Diese Nachrichtenseite gehört zu Tracking Lab und existiert nur für das Experiment, das du gestartet hast.")
                .contains("Halt 1 von 2. Sie lädt unseren Demo-Tracker mit dieser einen Zeile:")
                .contains("Weiter: Folge im Artikel dem Link zum Shop.")
                .contains("Die Jacke im Demo-Shop ansehen");
    }

    @Test
    void anUnknownLanguageFallsBackToEnglish() throws Exception {
        for (String lang : new String[] {null, "fr", "\"><b>x</b>"}) {
            String html = body(page("news.localhost", "/article", TECHNIQUE, LIVE, lang), 200);
            assertThat(html).contains("<html lang=\"en\">", "&amp;lang=en\"").doesNotContain("<b>x</b>");
        }
    }

    @ParameterizedTest
    @CsvSource(
            nullValues = "-",
            value = {
                "third-party-cookie, AAAAAAAAAAAAAAAAAAAAAA",
                "third-party-cookie, x",
                "third-party-cookie, -",
                "etag, k3f9Qw2LxT0aBc8dEfGhIj",
                "../x, k3f9Qw2LxT0aBc8dEfGhIj",
                "-, k3f9Qw2LxT0aBc8dEfGhIj",
                "-, -",
            })
    void withoutALiveRunItIsTheExplanationWithStatus404(String technique, String run) throws Exception {
        for (String[] site : new String[][] {{"news.localhost", "/article"}, {"shop.localhost", "/product"}}) {
            String html = body(page(site[0], site[1], technique, run, "en"), 404);
            assertThat(html).contains("This domain belongs to Tracking Lab").doesNotContain("<script");
        }
    }

    @Test
    void nothingFromTheRequestIsEchoed() throws Exception {
        String marker = "\"><b>x</b>";
        assertThat(body(page("news.localhost", "/article", marker, marker, marker), 404)).doesNotContain("<b>x</b>");
        assertThat(body(page("shop.localhost", "/product", TECHNIQUE, marker, marker), 404)).doesNotContain("<b>x</b>");
    }

    @Test
    void eachPageIsServedOnItsOwnSiteOnly() throws Exception {
        for (String host : new String[] {"shop.localhost", "tracker.localhost", "lab.localhost"}) {
            mvc.perform(page(host, "/article", TECHNIQUE, LIVE, "en")).andExpect(status().isNotFound());
        }
        for (String host : new String[] {"news.localhost", "tracker.localhost", "lab.localhost"}) {
            mvc.perform(page(host, "/product", TECHNIQUE, LIVE, "en")).andExpect(status().isNotFound());
        }
    }
}
