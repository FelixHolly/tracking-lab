package com.trackinglab.canvasfingerprint;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class CanvasFingerprintServiceTest {

    private static final String PICTURE = "a".repeat(64);
    private static final String OTHER = "0123456789abcdef".repeat(4);

    private static final Instant START = Instant.parse("2026-12-09T10:00:00Z");

    private final FakeTicker ticker = new FakeTicker();
    private Instant now = START;
    private final Clock clock = new Clock() {
        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    };
    private final CanvasFingerprintService service =
            new CanvasFingerprintService(StoreTesting.factory(ticker), new KeyedHasher(), clock);

    private void pass(Duration time) {
        ticker.advance(time);
        now = now.plus(time);
    }

    private int seenBefore(String fingerprint) {
        return service.seen(fingerprint).orElseThrow().seenBefore();
    }

    private long since(String fingerprint) {
        return service.seen(fingerprint).orElseThrow().since();
    }

    @Test
    void theFirstSightingHasNoneBeforeIt() {
        assertThat(seenBefore(PICTURE)).isEqualTo(0);
    }

    @Test
    void eachSightingCountsOneMore() {
        service.seen(PICTURE);
        assertThat(seenBefore(PICTURE)).isEqualTo(1);
        assertThat(seenBefore(PICTURE)).isEqualTo(2);
    }

    @Test
    void twoPicturesAreCountedApart() {
        service.seen(PICTURE);
        service.seen(PICTURE);
        assertThat(seenBefore(OTHER)).isEqualTo(0);
    }

    @Test
    void theCountEndsSixtyMinutesAfterTheFirstSighting() {
        service.seen(PICTURE);
        pass(Duration.ofMinutes(59));
        assertThat(seenBefore(PICTURE)).isEqualTo(1);
        pass(Duration.ofMinutes(1));
        assertThat(seenBefore(PICTURE)).isEqualTo(0);
    }

    @Test
    void forgettingSubtractsOnlyTheGivenSightings() {
        service.seen(PICTURE);
        service.seen(PICTURE);
        service.seen(PICTURE);
        service.forget(PICTURE, START.toEpochMilli(), 2);
        assertThat(seenBefore(PICTURE)).isEqualTo(1);
    }

    @Test
    void forgettingTheLastSightingRemovesTheRecord() {
        service.seen(PICTURE);
        service.forget(PICTURE, START.toEpochMilli(), 1);
        assertThat(seenBefore(PICTURE)).isEqualTo(0);
    }

    @Test
    void forgettingMoreThanWasSeenRemovesTheRecord() {
        service.seen(PICTURE);
        service.forget(PICTURE, START.toEpochMilli(), 50);
        assertThat(seenBefore(PICTURE)).isEqualTo(0);
    }

    @Test
    void forgettingAnUnknownPictureCreatesNothing() {
        service.forget(PICTURE, START.toEpochMilli(), 1);
        assertThat(seenBefore(PICTURE)).isEqualTo(0);
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -1, Integer.MIN_VALUE})
    void forgettingLessThanOneSightingChangesNothing(int sightings) {
        service.seen(PICTURE);
        service.forget(PICTURE, START.toEpochMilli(), sightings);
        assertThat(seenBefore(PICTURE)).isEqualTo(1);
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
        service.seen(PICTURE);
        assertThat(service.seen(value)).isEmpty();
        service.forget(value, START.toEpochMilli(), 1);
        assertThat(seenBefore(PICTURE)).isEqualTo(1);
    }

    @Test
    void everySightingOfARecordNamesTheSameStart() {
        assertThat(since(PICTURE)).isEqualTo(START.toEpochMilli());
        pass(Duration.ofMinutes(30));
        assertThat(since(PICTURE)).isEqualTo(START.toEpochMilli());
    }

    @Test
    void aRecordThatBeginsAgainNamesANewStart() {
        service.seen(PICTURE);
        pass(Duration.ofMinutes(61));
        assertThat(since(PICTURE)).isEqualTo(START.plus(Duration.ofMinutes(61)).toEpochMilli());
    }

    @Test
    void forgettingLeavesARecordThatBeganLater() {
        service.seen(PICTURE);
        pass(Duration.ofMinutes(61));
        service.seen(PICTURE);
        service.forget(PICTURE, START.toEpochMilli(), 1);
        assertThat(seenBefore(PICTURE)).isEqualTo(1);
    }
}
