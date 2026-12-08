package com.trackinglab.publisher;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.site.SiteTesting;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class TripLinksTest {

    private static final String RUN = "k3f9Qw2LxT0aBc8dEfGhIj";

    private final TripLinks links = new TripLinks(SiteTesting.sites());

    @Test
    void theTripStartsAtTheNewsArticle() {
        assertThat(links.start("third-party-cookie", RUN, "de"))
                .isEqualTo(new TripStart(
                        RUN, "https://news.localhost/article?technique=third-party-cookie&run=" + RUN + "&lang=de"));
    }

    @Test
    void theShopAndTheWayBackCarryTheSameRun() {
        assertThat(links.shop("link-decoration", RUN, "en"))
                .isEqualTo("https://shop.localhost/product?technique=link-decoration&run=" + RUN + "&lang=en");
        assertThat(links.lab("link-decoration", RUN, "de"))
                .isEqualTo("https://lab.localhost/de/lab/link-decoration?run=" + RUN);
    }

    @Test
    void germanStaysGerman() {
        assertThat(TripLinks.language("de")).isEqualTo("de");
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"en", "fr", "DE", "de\"><script>", "de-DE"})
    void everythingElseIsEnglish(String requested) {
        assertThat(TripLinks.language(requested)).isEqualTo("en");
        assertThat(links.lab("link-decoration", RUN, requested)).startsWith("https://lab.localhost/en/lab/");
    }
}
