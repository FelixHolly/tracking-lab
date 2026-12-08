package com.trackinglab.site;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class SitesTest {

    private final Sites sites = SiteTesting.sites();

    @Test
    void originIsHttpsAndTheConfiguredName() {
        assertThat(sites.origin(SiteRole.TRACKER)).isEqualTo("https://tracker.localhost");
        assertThat(sites.origin(SiteRole.LAB)).isEqualTo("https://lab.localhost");
    }

    @Test
    void aPageOfOursIsRecognised() {
        assertThat(sites.roleOfReferrer("https://news.localhost/article?x=1")).contains(SiteRole.NEWS);
        assertThat(sites.roleOfReferrer("HTTPS://LAB.LOCALHOST/")).contains(SiteRole.LAB);
        assertThat(sites.roleOfReferrer("https://shop.localhost")).contains(SiteRole.SHOP);
        assertThat(sites.roleOfReferrer("https://tracker.localhost:443/")).contains(SiteRole.TRACKER);
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(
            strings = {
                " ",
                "not a url",
                "http://news.localhost/",
                "https://example.org/",
                "https://news.localhost.evil.example/",
                "https://news.localhost@evil.example/",
                "https://evil.example/https://news.localhost/",
                "//news.localhost/",
                "news.localhost",
                "https://",
                "https://[::1",
            })
    void everythingElseIsNobody(String referer) {
        assertThat(sites.roleOfReferrer(referer)).isEmpty();
    }
}
