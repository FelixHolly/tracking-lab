package com.trackinglab.store;

import com.github.benmanes.caffeine.cache.Cache;
import java.util.Optional;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

public final class ExpiringStore<V extends Record> {

    private final Cache<KeyedHash, V> cache;

    ExpiringStore(Cache<KeyedHash, V> cache) {
        this.cache = cache;
    }

    public Optional<V> find(KeyedHash key) {
        return Optional.ofNullable(cache.getIfPresent(key));
    }

    public V upsert(KeyedHash key, Supplier<V> initial, UnaryOperator<V> update) {
        return cache.asMap().compute(key, (ignored, current) -> current == null ? initial.get() : update.apply(current));
    }

    /** Changes a record that exists and keeps its expiry. A change to null removes the record. */
    public Optional<V> update(KeyedHash key, UnaryOperator<V> change) {
        return Optional.ofNullable(cache.asMap().computeIfPresent(key, (ignored, current) -> change.apply(current)));
    }

    public Optional<V> take(KeyedHash key) {
        return Optional.ofNullable(cache.asMap().remove(key));
    }

    public void remove(KeyedHash key) {
        cache.invalidate(key);
    }

    public long size() {
        cache.cleanUp();
        return cache.estimatedSize();
    }
}
