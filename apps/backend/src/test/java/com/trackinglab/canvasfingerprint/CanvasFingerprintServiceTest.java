package com.trackinglab.canvasfingerprint;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class CanvasFingerprintServiceTest {

    private static final String PICTURE = "a".repeat(64);
    private static final String OTHER = "0123456789abcdef".repeat(4);

    private final FakeTicker ticker = new FakeTicker();
    private final CanvasFingerprintService service =
            new CanvasFingerprintService(StoreTesting.factory(ticker), new KeyedHasher());

    @Test
    void theFirstSightingHasNoneBeforeIt() {
        assertThat(service.seen(PICTURE)).hasValue(0);
    }

    @Test
    void eachSightingCountsOneMore() {
        service.seen(PICTURE);
        assertThat(service.seen(PICTURE)).hasValue(1);
        assertThat(service.seen(PICTURE)).hasValue(2);
    }

    @Test
    void twoPicturesAreCountedApart() {
        service.seen(PICTURE);
        service.seen(PICTURE);
        assertThat(service.seen(OTHER)).hasValue(0);
    }

    @Test
    void theCountEndsSixtyMinutesAfterTheFirstSighting() {
        service.seen(PICTURE);
        ticker.advance(Duration.ofMinutes(59));
        assertThat(service.seen(PICTURE)).hasValue(1);
        ticker.advance(Duration.ofMinutes(1));
        assertThat(service.seen(PICTURE)).hasValue(0);
    }

    @Test
    void forgettingSubtractsOnlyTheGivenSightings() {
        service.seen(PICTURE);
        service.seen(PICTURE);
        service.seen(PICTURE);
        service.forget(PICTURE, 2);
        assertThat(service.seen(PICTURE)).hasValue(1);
    }

    @Test
    void forgettingTheLastSightingRemovesTheRecord() {
        service.seen(PICTURE);
        service.forget(PICTURE, 1);
        assertThat(service.seen(PICTURE)).hasValue(0);
    }

    @Test
    void forgettingMoreThanWasSeenRemovesTheRecord() {
        service.seen(PICTURE);
        service.forget(PICTURE, 50);
        assertThat(service.seen(PICTURE)).hasValue(0);
    }

    @Test
    void forgettingAnUnknownPictureCreatesNothing() {
        service.forget(PICTURE, 1);
        assertThat(service.seen(PICTURE)).hasValue(0);
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -1, Integer.MIN_VALUE})
    void forgettingLessThanOneSightingChangesNothing(int sightings) {
        service.seen(PICTURE);
        service.forget(PICTURE, sightings);
        assertThat(service.seen(PICTURE)).hasValue(1);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(
            strings = {
                "",
                "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
                "gaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n"
            })
    void rejectsEverythingThatIsNotAFingerprint(String value) {
        assertThat(service.seen(value)).isEmpty();
        service.forget(value, 1);
    }
}
