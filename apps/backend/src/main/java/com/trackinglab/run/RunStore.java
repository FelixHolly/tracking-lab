package com.trackinglab.run;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.Identifiers;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.util.Optional;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

/**
 * One record per run. A run begins with a button press in the lab; every other request can
 * only change a run that exists, so nothing is ever stored for a visitor who did not ask.
 */
public final class RunStore<V extends Record> {

    private final ExpiringStore<V> store;
    private final KeyedHasher hasher;

    RunStore(ExpiringStore<V> store, KeyedHasher hasher) {
        this.store = store;
        this.hasher = hasher;
    }

    public String start(String previousRunId, Supplier<V> initial) {
        keyOf(previousRunId).ifPresent(store::remove);
        String runId = Identifiers.random();
        store.upsert(hasher.hash(runId), initial, existing -> existing);
        return runId;
    }

    public Optional<V> find(String runId) {
        return keyOf(runId).flatMap(store::find);
    }

    public Optional<V> update(String runId, UnaryOperator<V> change) {
        return keyOf(runId).flatMap(key -> store.update(key, change));
    }

    public Optional<V> finish(String runId) {
        return keyOf(runId).flatMap(store::take);
    }

    private Optional<KeyedHash> keyOf(String runId) {
        return Identifiers.isIdentifier(runId) ? Optional.of(hasher.hash(runId)) : Optional.empty();
    }
}
