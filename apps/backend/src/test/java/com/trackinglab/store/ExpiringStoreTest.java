package com.trackinglab.store;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class ExpiringStoreTest {

    record Visit(int count) {}

    private final FakeTicker ticker = new FakeTicker();
    private final KeyedHasher hasher = new KeyedHasher();
    private final KeyedHash key = hasher.hash("a");

    private ExpiringStore<Visit> store(long maxEntries) {
        return new ExpiringStoreFactory(new StoreProperties(Duration.ofMinutes(60), maxEntries), ticker)
                .create(Visit.class);
    }

    private static Visit create(ExpiringStore<Visit> store, KeyedHash key) {
        return store.upsert(key, () -> new Visit(1), visit -> new Visit(visit.count() + 1));
    }

    @Test
    void entryIsGoneAfterSixtyMinutes() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        ticker.advance(Duration.ofMinutes(59).plusSeconds(59));
        assertThat(store.find(key)).contains(new Visit(1));
        ticker.advance(Duration.ofSeconds(1));
        assertThat(store.find(key)).isEmpty();
    }

    @Test
    void updateDoesNotExtendTheLifetime() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        ticker.advance(Duration.ofMinutes(50));
        create(store, key);
        ticker.advance(Duration.ofMinutes(10));
        assertThat(store.find(key)).isEmpty();
    }

    @Test
    void readDoesNotExtendTheLifetime() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        ticker.advance(Duration.ofMinutes(59));
        assertThat(store.find(key)).isPresent();
        ticker.advance(Duration.ofMinutes(1));
        assertThat(store.find(key)).isEmpty();
    }

    @Test
    void upsertCreatesThenUpdates() {
        ExpiringStore<Visit> store = store(10);
        assertThat(create(store, key)).isEqualTo(new Visit(1));
        assertThat(create(store, key)).isEqualTo(new Visit(2));
        assertThat(store.find(key)).contains(new Visit(2));
    }

    @Test
    void removeDeletesAtOnce() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        store.remove(key);
        assertThat(store.find(key)).isEmpty();
    }

    @Test
    void tellsWhichRecordsWereCrowdedOut() {
        List<Visit> crowdedOut = new ArrayList<>();
        ExpiringStore<Visit> crowded = new ExpiringStoreFactory(
                        new StoreProperties(Duration.ofMinutes(60), 3), ticker)
                .create(Visit.class, crowdedOut::add);
        for (int i = 0; i < 5; i++) {
            create(crowded, hasher.hash("key-" + i));
        }
        assertThat(crowded.size()).isLessThanOrEqualTo(3);
        assertThat(crowdedOut).hasSize(2);
    }

    @Test
    void aRecordThatRanOutOrWasRemovedIsNotCrowdedOut() {
        List<Visit> crowdedOut = new ArrayList<>();
        ExpiringStore<Visit> roomy = new ExpiringStoreFactory(
                        new StoreProperties(Duration.ofMinutes(60), 3), ticker)
                .create(Visit.class, crowdedOut::add);
        create(roomy, key);
        roomy.remove(key);
        create(roomy, key);
        roomy.take(key);
        create(roomy, key);
        roomy.update(key, visit -> null);
        create(roomy, key);
        ticker.advance(Duration.ofMinutes(61));
        assertThat(roomy.size()).isZero();
        assertThat(crowdedOut).isEmpty();
    }

    @Test
    void sizeIsBounded() {
        ExpiringStore<Visit> store = store(3);
        for (int i = 0; i < 5; i++) {
            create(store, hasher.hash("key-" + i));
        }
        assertThat(store.size()).isLessThanOrEqualTo(3);
    }

    @Test
    void updateOfAnAbsentKeyCreatesNothing() {
        ExpiringStore<Visit> store = store(10);
        assertThat(store.update(key, visit -> new Visit(visit.count() + 1))).isEmpty();
        assertThat(store.size()).isZero();
    }

    @Test
    void updateKeepsTheOriginalExpiry() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        ticker.advance(Duration.ofMinutes(59));
        assertThat(store.update(key, visit -> new Visit(visit.count() + 1))).contains(new Visit(2));
        ticker.advance(Duration.ofMinutes(1));
        assertThat(store.find(key)).isEmpty();
    }

    @Test
    void aChangeToNothingRemovesTheRecord() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        assertThat(store.update(key, visit -> null)).isEmpty();
        assertThat(store.find(key)).isEmpty();
        assertThat(store.size()).isZero();
    }

    @Test
    void takeReturnsTheRecordAndRemovesIt() {
        ExpiringStore<Visit> store = store(10);
        create(store, key);
        assertThat(store.take(key)).contains(new Visit(1));
        assertThat(store.find(key)).isEmpty();
    }

    @Test
    void takeOfAnAbsentKeyIsEmpty() {
        assertThat(store(10).take(key)).isEmpty();
    }
}
