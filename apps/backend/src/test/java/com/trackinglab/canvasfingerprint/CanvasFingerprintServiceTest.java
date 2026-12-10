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
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class CanvasFingerprintServiceTest {

    private static final String PICTURE = "a".repeat(64);
    private static final String OTHER = "0123456789abcdef".repeat(4);
    private static final String TAB = "A".repeat(22);
    private static final String OTHER_TAB = "B".repeat(22);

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

    private CanvasAnswer ask(String fingerprint, String tab) {
        return service.seen(fingerprint, tab).orElseThrow();
    }

    private int seenElsewhere(String fingerprint, String tab) {
        return ask(fingerprint, tab).seenElsewhere();
    }

    @Test
    void theFirstSightingHasNoneFromElsewhere() {
        assertThat(ask(PICTURE, TAB)).isEqualTo(new CanvasAnswer(0, 1));
    }

    @Test
    void aTabNeverSeesItsOwnSightingsAsFromElsewhere() {
        ask(PICTURE, TAB);
        ask(PICTURE, TAB);
        assertThat(ask(PICTURE, TAB)).isEqualTo(new CanvasAnswer(0, 3));
    }

    @Test
    void sightingsOfAnotherTabCountAsFromElsewhere() {
        ask(PICTURE, TAB);
        ask(PICTURE, TAB);
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(2, 1));
        assertThat(ask(PICTURE, TAB)).isEqualTo(new CanvasAnswer(1, 3));
    }

    @Test
    void twoPicturesAreCountedApart() {
        ask(PICTURE, TAB);
        ask(PICTURE, OTHER_TAB);
        assertThat(ask(OTHER, TAB)).isEqualTo(new CanvasAnswer(0, 1));
    }

    @Test
    void theCountEndsSixtyMinutesAfterTheFirstSighting() {
        ask(PICTURE, TAB);
        pass(Duration.ofMinutes(59));
        assertThat(seenElsewhere(PICTURE, OTHER_TAB)).isEqualTo(1);
        pass(Duration.ofMinutes(1));
        assertThat(seenElsewhere(PICTURE, OTHER_TAB)).isEqualTo(0);
    }

    @Test
    void aTabThatJoinedLateStartsAtOneWhenTheCountBeginsAgain() {
        ask(PICTURE, TAB);
        pass(Duration.ofMinutes(30));
        ask(PICTURE, OTHER_TAB);
        ask(PICTURE, OTHER_TAB);
        pass(Duration.ofMinutes(31));
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(0, 1));
        assertThat(ask(PICTURE, TAB)).isEqualTo(new CanvasAnswer(1, 1));
    }

    @Test
    void aTabOfTheNewCountIsRememberedForAsLongAsThatCountRuns() {
        ask(PICTURE, TAB);
        pass(Duration.ofMinutes(30));
        ask(PICTURE, OTHER_TAB);
        pass(Duration.ofMinutes(31));
        ask(PICTURE, OTHER_TAB);
        pass(Duration.ofMinutes(45));
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(0, 2));
    }

    @Test
    void forgettingTakesOffOnlyThatTabsSightings() {
        ask(PICTURE, TAB);
        ask(PICTURE, TAB);
        ask(PICTURE, OTHER_TAB);
        service.forget(PICTURE, TAB);
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(0, 2));
        assertThat(ask(PICTURE, TAB)).isEqualTo(new CanvasAnswer(2, 1));
    }

    @Test
    void forgettingTheLastSightingsLeavesNothing() {
        ask(PICTURE, TAB);
        service.forget(PICTURE, TAB);
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(0, 1));
    }

    @Test
    void forgettingTwiceTakesNothingFromOthers() {
        ask(PICTURE, TAB);
        ask(PICTURE, OTHER_TAB);
        service.forget(PICTURE, TAB);
        service.forget(PICTURE, TAB);
        assertThat(ask(PICTURE, "C".repeat(22))).isEqualTo(new CanvasAnswer(1, 1));
    }

    @Test
    void forgettingAnUnknownTabOrPictureChangesNothing() {
        ask(PICTURE, TAB);
        service.forget(PICTURE, OTHER_TAB);
        service.forget(OTHER, TAB);
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(1, 1));
    }

    @Test
    void forgettingLeavesACountThatBeganAfterTheTabsLastSighting() {
        ask(PICTURE, TAB);
        pass(Duration.ofMinutes(30));
        ask(PICTURE, OTHER_TAB);
        pass(Duration.ofMinutes(31));
        ask(PICTURE, TAB);
        service.forget(PICTURE, OTHER_TAB);
        assertThat(ask(PICTURE, "C".repeat(22))).isEqualTo(new CanvasAnswer(1, 1));
    }

    @Test
    void aTabWhoseRecordWasCrowdedOutIsNeverTakenForSomeoneElse() {
        List<String> tabs = IntStream.range(0, 1100)
                .mapToObj(number -> String.format("%022d", number))
                .toList();
        tabs.forEach(tab -> ask(PICTURE, tab));
        tabs.forEach(tab -> service.forget(PICTURE, tab));
        assertThat(ask(PICTURE, TAB)).isEqualTo(new CanvasAnswer(0, 1));
    }

    @Test
    void aCrowdedStoreNeverShowsATabItsOwnSightingsAsFromElsewhere() {
        ask(PICTURE, TAB);
        IntStream.range(0, 1100).forEach(number -> ask(OTHER, String.format("%022d", number)));
        assertThat(seenElsewhere(PICTURE, TAB)).isZero();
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
        ask(PICTURE, TAB);
        assertThat(service.seen(value, TAB)).isEmpty();
        service.forget(value, TAB);
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(1, 1));
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "short", "AAAAAAAAAAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAAAAAAA!", "AAAAAAAAAAAAAAAAAAAAA\n"})
    void rejectsEverythingThatIsNotATabNumber(String value) {
        ask(PICTURE, TAB);
        assertThat(service.seen(PICTURE, value)).isEmpty();
        service.forget(PICTURE, value);
        assertThat(ask(PICTURE, OTHER_TAB)).isEqualTo(new CanvasAnswer(1, 1));
    }
}
