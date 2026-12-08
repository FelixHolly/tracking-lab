package com.trackinglab.linkdecoration;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.publisher.PublisherTesting;
import com.trackinglab.run.RunTesting;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class LinkDecorationServiceTest {

    private static final String NEWS = "https://news.localhost/";
    private static final String SHOP = "https://shop.localhost/";
    private static final String NUMBER = "k3f9Qw2LxT0aBc8dEfGhIj";
    private static final String OTHER = "AAAAAAAAAAAAAAAAAAAAAA";

    private final FakeTicker ticker = new FakeTicker();
    private final LinkDecorationService service = new LinkDecorationService(
            RunTesting.stores(ticker), new KeyedHasher(), SiteTesting.sites(), PublisherTesting.links());

    private String startedOnNews() {
        String runId = service.start(null, "en").runId();
        service.reported(runId, NEWS, NUMBER, null, null);
        return runId;
    }

    private String verdictAfterShop(String known, String unknown) {
        String runId = startedOnNews();
        service.reported(runId, SHOP, null, known, unknown);
        return service.finish(runId).orElseThrow().verdict();
    }

    @Test
    void startLeadsToTheNewsArticle() {
        assertThat(service.start(null, "de").tripUrl())
                .startsWith("https://news.localhost/article?technique=link-decoration&run=")
                .endsWith("&lang=de");
        assertThat(service.id()).isEqualTo("link-decoration");
    }

    @Test
    void bothNumbersArrived() {
        String runId = startedOnNews();
        service.reported(runId, SHOP, null, NUMBER, NUMBER);
        assertThat(service.finish(runId)).contains(new DecorationResult("both-arrived", 1, 1));
    }

    @Test
    void onlyTheUnknownNameArrived() {
        assertThat(verdictAfterShop(null, NUMBER)).isEqualTo("only-unknown-arrived");
    }

    @Test
    void onlyTheWellKnownNameArrived() {
        assertThat(verdictAfterShop(NUMBER, null)).isEqualTo("only-known-arrived");
    }

    @Test
    void neitherArrived() {
        assertThat(verdictAfterShop(null, null)).isEqualTo("stripped");
    }

    @Test
    void aNumberThatDiffersFromTheOneSentDoesNotCount() {
        assertThat(verdictAfterShop(OTHER, OTHER)).isEqualTo("stripped");
        assertThat(verdictAfterShop(OTHER, NUMBER)).isEqualTo("only-unknown-arrived");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "x", "<script>", "k3f9Qw2LxT0aBc8dEfGh/j"})
    void malformedValuesAreIgnored(String value) {
        assertThat(verdictAfterShop(value, value)).isEqualTo("stripped");
        assertThat(verdictAfterShop("x".repeat(5000), NUMBER)).isEqualTo("only-unknown-arrived");
        String runId = service.start(null, "en").runId();
        service.reported(runId, NEWS, value, null, null);
        service.reported(runId, SHOP, null, value, value);
        assertThat(service.finish(runId).orElseThrow().verdict()).isEqualTo("unclear");
    }

    @Test
    void aNumberReportedFromTheShopAsSentIsIgnored() {
        String runId = startedOnNews();
        service.reported(runId, SHOP, OTHER, null, null);
        service.reported(runId, SHOP, null, NUMBER, NUMBER);
        assertThat(service.finish(runId)).contains(new DecorationResult("both-arrived", 1, 2));
    }

    @Test
    void noReportAtAllMeansTheTrackerWasBlocked() {
        String runId = service.start(null, "en").runId();
        assertThat(service.finish(runId)).contains(new DecorationResult("tracker-blocked", 0, 0));
    }

    @Test
    void aReportFromOneSiteOnlyIsUnclear() {
        assertThat(service.finish(startedOnNews()).orElseThrow().verdict()).isEqualTo("unclear");
        String runId = service.start(null, "en").runId();
        service.reported(runId, SHOP, null, NUMBER, NUMBER);
        assertThat(service.finish(runId).orElseThrow().verdict()).isEqualTo("unclear");
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"x", "k3f9Qw2LxT0aBc8dEfGhIj"})
    void nothingHappensWithoutALiveRun(String runId) {
        service.reported(runId, NEWS, NUMBER, null, null);
        assertThat(service.finish(runId)).isEmpty();
        assertThat(service.isLive(runId)).isFalse();
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"https://lab.localhost/", "https://tracker.localhost/", "https://example.org/", "http://news.localhost/"})
    void nothingHappensUnlessAPublisherPageAsked(String referer) {
        String runId = service.start(null, "en").runId();
        service.reported(runId, referer, NUMBER, NUMBER, NUMBER);
        assertThat(service.finish(runId).orElseThrow().verdict()).isEqualTo("tracker-blocked");
    }

    @Test
    void startTakesThePreviousRunOffTheServer() {
        String first = service.start(null, "en").runId();
        service.start(first, "en");
        assertThat(service.isLive(first)).isFalse();
    }

    @Test
    void finishTakesTheRunOffTheServer() {
        String runId = startedOnNews();
        service.finish(runId);
        assertThat(service.finish(runId)).isEmpty();
    }

    @Test
    void aRunEndsAfterSixtyMinutes() {
        String runId = startedOnNews();
        ticker.advance(Duration.ofMinutes(60));
        assertThat(service.isLive(runId)).isFalse();
    }

    @Test
    void theOrderInWhichTheReportsArriveDoesNotMatter() {
        String runId = service.start(null, "en").runId();
        service.reported(runId, SHOP, null, NUMBER, NUMBER);
        service.reported(runId, NEWS, NUMBER, null, null);
        assertThat(service.finish(runId).orElseThrow().verdict()).isEqualTo("both-arrived");
    }
}
