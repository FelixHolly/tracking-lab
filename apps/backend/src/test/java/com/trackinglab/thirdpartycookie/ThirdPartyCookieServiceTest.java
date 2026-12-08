package com.trackinglab.thirdpartycookie;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.publisher.PublisherTesting;
import com.trackinglab.publisher.TripStart;
import com.trackinglab.run.RunTesting;
import com.trackinglab.site.SiteTesting;
import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import java.time.Duration;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class ThirdPartyCookieServiceTest {

    private static final String NEWS = "https://news.localhost/";
    private static final String SHOP = "https://shop.localhost/";

    private final FakeTicker ticker = new FakeTicker();
    private final ThirdPartyCookieService service = new ThirdPartyCookieService(
            RunTesting.stores(ticker), new KeyedHasher(), SiteTesting.sites(), PublisherTesting.links());

    private String start() {
        return service.start(null, "en").runId();
    }

    private Optional<String> seen(String runId, String page, String cookie) {
        return service.seen(runId, page, cookie);
    }

    private CookieTripResult finish(String runId) {
        return service.finish(runId).orElseThrow();
    }

    @Test
    void startLeadsToTheNewsArticle() {
        TripStart start = service.start(null, "de");
        assertThat(start.tripUrl())
                .isEqualTo("https://news.localhost/article?technique=third-party-cookie&run=" + start.runId() + "&lang=de");
        assertThat(service.id()).isEqualTo("third-party-cookie");
    }

    @Test
    void oneJarForAllSitesIsLinked() {
        String runId = start();
        String cookie = seen(runId, NEWS, null).orElseThrow();
        assertThat(seen(runId, NEWS, cookie)).isEmpty();
        assertThat(seen(runId, SHOP, cookie)).isEmpty();
        assertThat(seen(runId, SHOP, cookie)).isEmpty();
        assertThat(finish(runId)).isEqualTo(new CookieTripResult("linked", 2, 2));
    }

    @Test
    void linkedEvenWhenTheVisitorLeftTheNewsSiteAfterOneRequest() {
        String runId = start();
        String cookie = seen(runId, NEWS, null).orElseThrow();
        seen(runId, SHOP, cookie);
        assertThat(finish(runId)).isEqualTo(new CookieTripResult("linked", 1, 1));
    }

    @Test
    void aJarPerSiteIsKeptApart() {
        String runId = start();
        String onNews = seen(runId, NEWS, null).orElseThrow();
        seen(runId, NEWS, onNews);
        String onShop = seen(runId, SHOP, null).orElseThrow();
        assertThat(onShop).isNotEqualTo(onNews);
        seen(runId, SHOP, onShop);
        assertThat(finish(runId).verdict()).isEqualTo("kept-apart");
    }

    @Test
    void aCookieLeftFromAnEarlierTripStillLinks() {
        String earlier = seen(start(), NEWS, null).orElseThrow();
        String runId = start();
        assertThat(seen(runId, NEWS, earlier)).isEmpty();
        seen(runId, NEWS, earlier);
        seen(runId, SHOP, earlier);
        seen(runId, SHOP, earlier);
        assertThat(finish(runId).verdict()).isEqualTo("linked");
    }

    @Test
    void cookiesLeftFromAnEarlierTripStillKeepApart() {
        String first = start();
        String onNews = seen(first, NEWS, null).orElseThrow();
        String onShop = seen(first, SHOP, null).orElseThrow();
        String runId = start();
        seen(runId, NEWS, onNews);
        seen(runId, NEWS, onNews);
        seen(runId, SHOP, onShop);
        seen(runId, SHOP, onShop);
        assertThat(finish(runId).verdict()).isEqualTo("kept-apart");
    }

    @Test
    void aBrowserThatReturnsNothingHasNotAccepted() {
        String runId = start();
        assertThat(seen(runId, NEWS, null)).isPresent();
        assertThat(seen(runId, NEWS, null)).isEmpty();
        assertThat(seen(runId, SHOP, null)).isPresent();
        assertThat(seen(runId, SHOP, null)).isEmpty();
        assertThat(finish(runId)).isEqualTo(new CookieTripResult("not-accepted", 2, 2));
    }

    @Test
    void noRequestAtAllMeansTheTrackerWasBlocked() {
        assertThat(finish(start())).isEqualTo(new CookieTripResult("tracker-blocked", 0, 0));
    }

    @Test
    void oneSiteWithoutRequestsIsUnclear() {
        String runId = start();
        String cookie = seen(runId, NEWS, null).orElseThrow();
        seen(runId, NEWS, cookie);
        assertThat(finish(runId).verdict()).isEqualTo("unclear");
    }

    @Test
    void oneRequestOnTheShopWithoutACookieIsUnclear() {
        String runId = start();
        seen(runId, NEWS, null);
        seen(runId, NEWS, null);
        seen(runId, SHOP, null);
        assertThat(finish(runId).verdict()).isEqualTo("unclear");
    }

    @Test
    void aCookieThatOnlyCameBackOnTheNewsSiteIsUnclear() {
        String runId = start();
        String cookie = seen(runId, NEWS, null).orElseThrow();
        seen(runId, NEWS, cookie);
        seen(runId, SHOP, null);
        seen(runId, SHOP, null);
        assertThat(finish(runId).verdict()).isEqualTo("unclear");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "x", "k3f9Qw2LxT0aBc8dEfGh/j", "<script>"})
    void malformedCookieValuesCountAsNone(String cookie) {
        String runId = start();
        assertThat(seen(runId, NEWS, cookie)).isPresent();
        assertThat(seen(runId, NEWS, cookie)).isEmpty();
        seen(runId, SHOP, cookie);
        seen(runId, SHOP, "x".repeat(5000));
        assertThat(finish(runId).verdict()).isEqualTo("not-accepted");
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"x", "k3f9Qw2LxT0aBc8dEfGhIj"})
    void nothingHappensWithoutALiveRun(String runId) {
        assertThat(seen(runId, NEWS, null)).isEmpty();
        assertThat(service.finish(runId)).isEmpty();
        assertThat(service.isLive(runId)).isFalse();
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"https://lab.localhost/", "https://tracker.localhost/", "https://example.org/", "http://news.localhost/"})
    void nothingHappensUnlessAPublisherPageAsked(String referer) {
        String runId = start();
        assertThat(seen(runId, referer, null)).isEmpty();
        assertThat(finish(runId).verdict()).isEqualTo("tracker-blocked");
    }

    @Test
    void startTakesThePreviousRunOffTheServer() {
        String first = start();
        String second = service.start(first, "en").runId();
        assertThat(service.isLive(first)).isFalse();
        assertThat(service.isLive(second)).isTrue();
    }

    @Test
    void finishTakesTheRunOffTheServer() {
        String runId = start();
        finish(runId);
        assertThat(service.finish(runId)).isEmpty();
        assertThat(service.isLive(runId)).isFalse();
    }

    @Test
    void aRunEndsAfterSixtyMinutes() {
        String runId = start();
        ticker.advance(Duration.ofMinutes(60));
        assertThat(service.isLive(runId)).isFalse();
        assertThat(seen(runId, NEWS, null)).isEmpty();
    }

    @Test
    void aShopCookieProvesNothingWhileTheNewsCookieNeverCameBack() {
        String runId = start();
        seen(runId, NEWS, null);
        String onShop = seen(runId, SHOP, null).orElseThrow();
        seen(runId, SHOP, onShop);
        assertThat(finish(runId).verdict()).isEqualTo("unclear");
    }
}
