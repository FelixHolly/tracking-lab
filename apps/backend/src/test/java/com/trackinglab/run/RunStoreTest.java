package com.trackinglab.run;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.store.FakeTicker;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class RunStoreTest {

    record Counted(int count) {}

    private static final String UNKNOWN = "k3f9Qw2LxT0aBc8dEfGhIj";

    private final FakeTicker ticker = new FakeTicker();
    private final RunStore<Counted> runs = RunTesting.stores(ticker).create(Counted.class);

    private String start() {
        return runs.start(null, () -> new Counted(0));
    }

    @Test
    void startReturnsAnIdentifierAndHoldsTheInitialRecord() {
        String runId = start();
        assertThat(runId).matches("^[A-Za-z0-9_-]{22}$");
        assertThat(runs.find(runId)).contains(new Counted(0));
    }

    @Test
    void startTakesThePreviousRunOffTheStore() {
        String first = start();
        String second = runs.start(first, () -> new Counted(0));
        assertThat(second).isNotEqualTo(first);
        assertThat(runs.find(first)).isEmpty();
        assertThat(runs.find(second)).isPresent();
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"x", "../../etc/passwd"})
    void aMalformedPreviousIdIsIgnored(String previous) {
        String kept = start();
        String runId = runs.start(previous, () -> new Counted(0));
        assertThat(runs.find(runId)).isPresent();
        assertThat(runs.find(kept)).isPresent();
        assertThat(runs.start("x".repeat(5000), () -> new Counted(0))).isNotBlank();
    }

    @Test
    void updateChangesALiveRun() {
        String runId = start();
        assertThat(runs.update(runId, run -> new Counted(run.count() + 1))).contains(new Counted(1));
        assertThat(runs.find(runId)).contains(new Counted(1));
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "x", UNKNOWN, "k3f9Qw2LxT0aBc8dEfGh/j"})
    void updateOfAnUnknownOrMalformedRunCreatesNothing(String runId) {
        assertThat(runs.update(runId, run -> new Counted(run.count() + 1))).isEmpty();
        assertThat(runs.find(runId)).isEmpty();
        assertThat(runs.finish(runId)).isEmpty();
    }

    @Test
    void finishReturnsTheRecordOnce() {
        String runId = start();
        assertThat(runs.finish(runId)).contains(new Counted(0));
        assertThat(runs.finish(runId)).isEmpty();
    }

    @Test
    void aRunEndsSixtyMinutesAfterItStartedEvenWhenUpdated() {
        String runId = start();
        ticker.advance(Duration.ofMinutes(59));
        runs.update(runId, run -> new Counted(run.count() + 1));
        ticker.advance(Duration.ofMinutes(1));
        assertThat(runs.find(runId)).isEmpty();
        assertThat(runs.update(runId, run -> run)).isEmpty();
    }
}
