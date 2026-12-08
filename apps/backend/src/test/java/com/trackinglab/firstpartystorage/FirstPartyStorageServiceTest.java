package com.trackinglab.firstpartystorage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class FirstPartyStorageServiceTest {

    private static final String FORMAT = "^[A-Za-z0-9_-]{22}$";

    private final FakeTicker ticker = new FakeTicker();
    private final FirstPartyStorageService service =
            new FirstPartyStorageService(StoreTesting.factory(ticker), new KeyedHasher());

    @Test
    void aFirstVisitIssuesANumber() {
        StorageVisit visit = service.visit(null);
        assertThat(visit.cookieId()).matches(FORMAT);
        assertThat(visit.visits()).isEqualTo(1);
        assertThat(visit.cookieSent()).isFalse();
    }

    @Test
    void aReturnedNumberIsCounted() {
        String number = service.visit(null).cookieId();
        assertThat(service.visit(number)).isEqualTo(new StorageVisit(number, 2, true));
        assertThat(service.visit(number)).isEqualTo(new StorageVisit(number, 3, true));
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"k3f9Qw2LxT0aBc8dEfGhIj", "a b", "k3f9Qw2LxT0aBc8dEfGh/j"})
    void anUnknownOrMalformedNumberGetsANewOne(String presented) {
        StorageVisit visit = service.visit(presented);
        assertThat(visit.cookieId()).matches(FORMAT).isNotEqualTo(presented);
        assertThat(visit).isEqualTo(new StorageVisit(visit.cookieId(), 1, false));
        assertThat(service.visit("x".repeat(5000)).cookieSent()).isFalse();
    }

    @Test
    void forgetRemovesTheCount() {
        String number = service.visit(null).cookieId();
        service.forget(number);
        StorageVisit next = service.visit(number);
        assertThat(next.cookieSent()).isFalse();
        assertThat(next.visits()).isEqualTo(1);
        assertThat(next.cookieId()).isNotEqualTo(number);
        assertThatCode(() -> service.forget(null)).doesNotThrowAnyException();
        assertThatCode(() -> service.forget("nope")).doesNotThrowAnyException();
    }

    @Test
    void forgottenAfterSixtyMinutes() {
        String number = service.visit(null).cookieId();
        ticker.advance(Duration.ofMinutes(59));
        assertThat(service.visit(number).visits()).isEqualTo(2);
        ticker.advance(Duration.ofMinutes(1));
        assertThat(service.visit(number).cookieSent()).isFalse();
    }

    @Test
    void theStoreNeverHoldsTheNumber() {
        assertThat(CookieVisits.class.getRecordComponents())
                .extracting(component -> component.getType().getName())
                .containsExactly("int");
    }
}
