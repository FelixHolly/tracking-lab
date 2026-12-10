package com.trackinglab.store;

import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.Expiry;
import com.github.benmanes.caffeine.cache.RemovalCause;
import com.github.benmanes.caffeine.cache.Ticker;
import java.time.Duration;
import java.util.function.Consumer;
import org.springframework.stereotype.Component;

@Component
public class ExpiringStoreFactory {

    private final StoreProperties properties;
    private final Ticker ticker;

    ExpiringStoreFactory(StoreProperties properties, Ticker ticker) {
        this.properties = properties;
        this.ticker = ticker;
    }

    public <V extends Record> ExpiringStore<V> create(Class<V> recordType) {
        return create(recordType, crowdedOut -> {});
    }

    /** For records that others depend on: the listener is told when a full store drops one before its time. */
    public <V extends Record> ExpiringStore<V> create(Class<V> recordType, Consumer<V> onCrowdedOut) {
        StorableTypes.requireStorable(recordType);
        return new ExpiringStore<>(Caffeine.newBuilder()
                .maximumSize(properties.maxEntries())
                .ticker(ticker)
                .executor(Runnable::run)
                .expireAfter(new FromCreation<V>(properties.lifetime().toNanos()))
                .removalListener((KeyedHash key, V dropped, RemovalCause cause) -> {
                    if (cause == RemovalCause.SIZE && dropped != null) {
                        onCrowdedOut.accept(dropped);
                    }
                })
                .build());
    }

    public Duration lifetime() {
        return properties.lifetime();
    }

    private record FromCreation<V>(long lifetimeNanos) implements Expiry<KeyedHash, V> {

        @Override
        public long expireAfterCreate(KeyedHash key, V value, long currentTime) {
            return lifetimeNanos;
        }

        @Override
        public long expireAfterUpdate(KeyedHash key, V value, long currentTime, long currentDuration) {
            return currentDuration;
        }

        @Override
        public long expireAfterRead(KeyedHash key, V value, long currentTime, long currentDuration) {
            return currentDuration;
        }
    }
}
