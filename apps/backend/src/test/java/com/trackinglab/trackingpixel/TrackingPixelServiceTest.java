package com.trackinglab.trackingpixel;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.run.RunTesting;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class TrackingPixelServiceTest {

    private static final String LAB_PAGE = "https://lab.localhost/";
    private static final String ADDRESS = "203.0.113.7";
    private static final String BROWSER = "Mozilla/5.0 Test";
    private static final Instant NOW = Instant.parse("2026-12-08T10:00:00Z");

    private final FakeTicker ticker = new FakeTicker();
    private final TrackingPixelService service = new TrackingPixelService(
            RunTesting.stores(ticker), new KeyedHasher(), SiteTesting.sites(), Clock.fixed(NOW, ZoneOffset.UTC));

    private Optional<String> seen(String runId, String cookie) {
        return service.seen(runId, LAB_PAGE, cookie, ADDRESS, BROWSER);
    }

    private PixelResult finish(String runId) {
        return service.finish(runId, ADDRESS, BROWSER).orElseThrow();
    }

    @Test
    void startNamesThePixelOnTheTracker() {
        PixelStart start = service.start();
        assertThat(start.runId()).matches("^[A-Za-z0-9_-]{22}$");
        assertThat(start.pixelUrl()).isEqualTo("https://tracker.localhost/pixel.gif?run=" + start.runId());
        assertThat(finish(start.runId())).isEqualTo(new PixelResult(0, null, null, false, false, false));
    }

    @Test
    void aRequestFromTheLabPageIsCounted() {
        String runId = service.start().runId();
        assertThat(seen(runId, null)).get().asString().matches("^[A-Za-z0-9_-]{22}$");
        assertThat(finish(runId)).isEqualTo(new PixelResult(1, "lab", NOW, true, true, false));
    }

    @Test
    void theSecondRequestShowsThatTheCookieCameBack() {
        String runId = service.start().runId();
        String cookie = seen(runId, null).orElseThrow();
        assertThat(seen(runId, cookie)).isEmpty();
        PixelResult result = finish(runId);
        assertThat(result.requests()).isEqualTo(2);
        assertThat(result.cookieReturned()).isTrue();
    }

    @Test
    void aBrowserThatReturnsNothingIsSeenWithoutACookie() {
        String runId = service.start().runId();
        assertThat(seen(runId, null)).isPresent();
        assertThat(seen(runId, null)).isEmpty();
        PixelResult result = finish(runId);
        assertThat(result.requests()).isEqualTo(2);
        assertThat(result.cookieReturned()).isFalse();
    }

    @Test
    void aCookieKeptFromAnEarlierRunIsNotReplaced() {
        String earlier = seen(service.start().runId(), null).orElseThrow();
        String runId = service.start().runId();
        assertThat(seen(runId, earlier)).isEmpty();
        assertThat(seen(runId, earlier)).isEmpty();
        assertThat(finish(runId).cookieReturned()).isTrue();
    }

    @Test
    void aDifferentCookieOnTheSecondRequestDoesNotCount() {
        String runId = service.start().runId();
        seen(runId, null);
        assertThat(seen(runId, "k3f9Qw2LxT0aBc8dEfGhIj")).isEmpty();
        assertThat(finish(runId).cookieReturned()).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "x", "k3f9Qw2LxT0aBc8dEfGh/j", "<script>"})
    void malformedCookieValuesAreIgnored(String cookie) {
        String runId = service.start().runId();
        assertThat(seen(runId, cookie)).isPresent();
        assertThat(seen(runId, cookie)).isEmpty();
        assertThat(finish(runId).cookieReturned()).isFalse();
        assertThat(seen(service.start().runId(), "x".repeat(5000))).isPresent();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"x", "k3f9Qw2LxT0aBc8dEfGhIj"})
    void nothingHappensWithoutALiveRun(String runId) {
        assertThat(seen(runId, null)).isEmpty();
        assertThat(service.finish(runId, ADDRESS, BROWSER)).isEmpty();
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(
            strings = {
                "https://example.org/",
                "https://news.localhost/article",
                "https://tracker.localhost/",
                "http://lab.localhost/",
                "lab.localhost"
            })
    void nothingHappensUnlessTheLabPageAsked(String referer) {
        String runId = service.start().runId();
        assertThat(service.seen(runId, referer, null, ADDRESS, BROWSER)).isEmpty();
        assertThat(finish(runId).requests()).isZero();
    }

    @Test
    void finishComparesAddressAndBrowserByHash() {
        String runId = service.start().runId();
        seen(runId, null);
        PixelResult result = service.finish(runId, "198.51.100.9", BROWSER).orElseThrow();
        assertThat(result.sameAddress()).isFalse();
        assertThat(result.sameBrowser()).isTrue();
    }

    @Test
    void aMissingAddressOrBrowserIsNoError() {
        String runId = service.start().runId();
        assertThat(service.seen(runId, LAB_PAGE, null, null, null)).isPresent();
        PixelResult result = service.finish(runId, null, null).orElseThrow();
        assertThat(result.sameAddress()).isTrue();
        assertThat(result.sameBrowser()).isTrue();
    }

    @Test
    void finishTakesTheRunOffTheServer() {
        String runId = service.start().runId();
        finish(runId);
        assertThat(service.finish(runId, ADDRESS, BROWSER)).isEmpty();
        assertThat(seen(runId, null)).isEmpty();
    }

    @Test
    void aRunEndsAfterSixtyMinutes() {
        String runId = service.start().runId();
        seen(runId, null);
        ticker.advance(Duration.ofMinutes(60));
        assertThat(seen(runId, null)).isEmpty();
        assertThat(service.finish(runId, ADDRESS, BROWSER)).isEmpty();
    }
}
