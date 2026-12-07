package com.trackinglab.etag;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class EtagServiceTest {

    private static final String FORMAT = "^[A-Za-z0-9_-]{22}$";

    private final FakeTicker ticker = new FakeTicker();
    private final EtagService service = new EtagService(StoreTesting.factory(ticker), new KeyedHasher());

    private static String quoted(String token) {
        return "\"" + token + "\"";
    }

    @Test
    void issuesATokenInTheIdentifierFormat() {
        EtagExchange exchange = service.exchange(null);
        assertThat(exchange.notModified()).isFalse();
        assertThat(exchange.token()).matches(FORMAT);
        assertThat(service.sighting(exchange.token())).contains(new EtagSighting(1, false));
    }

    @Test
    void recognisesAKnownToken() {
        String token = service.exchange(null).token();
        EtagExchange second = service.exchange(quoted(token));
        assertThat(second.notModified()).isTrue();
        assertThat(second.token()).isEqualTo(token);
        assertThat(service.sighting(token)).contains(new EtagSighting(2, true));
    }

    @Test
    void countsEveryRevalidation() {
        String token = service.exchange(null).token();
        for (int i = 0; i < 3; i++) {
            service.exchange(quoted(token));
        }
        assertThat(service.sighting(token)).map(EtagSighting::visits).contains(4);
    }

    @Test
    void unknownTokenGetsANewOne() {
        String unknown = "AAAAAAAAAAAAAAAAAAAAAA";
        EtagExchange exchange = service.exchange(quoted(unknown));
        assertThat(exchange.notModified()).isFalse();
        assertThat(exchange.token()).isNotEqualTo(unknown).matches(FORMAT);
        assertThat(service.sighting(unknown)).isEmpty();
    }

    @Test
    void malformedValidatorsAreTreatedAsAbsent() {
        String token = service.exchange(null).token();
        String[] malformed = {
            "W/" + quoted(token),
            quoted(token) + ", " + quoted("BBBBBBBBBBBBBBBBBBBBBB"),
            "*",
            quoted("short"),
            token,
            "x".repeat(5000),
            quoted(token.substring(0, 21) + "/"),
            ""
        };
        for (String value : malformed) {
            EtagExchange exchange = service.exchange(value);
            assertThat(exchange.notModified()).as(value).isFalse();
            assertThat(exchange.token()).as(value).isNotEqualTo(token).matches(FORMAT);
        }
        assertThat(service.sighting(token)).contains(new EtagSighting(1, false));
    }

    @Test
    void forgetRemovesTheSighting() {
        String token = service.exchange(null).token();
        service.forget(token);
        assertThat(service.sighting(token)).isEmpty();
        assertThatCode(() -> service.forget("AAAAAAAAAAAAAAAAAAAAAA")).doesNotThrowAnyException();
        assertThatCode(() -> service.forget("not a token")).doesNotThrowAnyException();
        assertThatCode(() -> service.forget(null)).doesNotThrowAnyException();
    }

    @Test
    void sightingOfAMalformedTokenIsEmpty() {
        assertThat(service.sighting("not a token")).isEmpty();
        assertThat(service.sighting(null)).isEmpty();
    }

    @Test
    void forgottenAfterSixtyMinutes() {
        String token = service.exchange(null).token();
        ticker.advance(Duration.ofMinutes(60));
        assertThat(service.sighting(token)).isEmpty();
        EtagExchange later = service.exchange(quoted(token));
        assertThat(later.notModified()).isFalse();
        assertThat(later.token()).isNotEqualTo(token);
    }
}
