package com.trackinglab.store;

import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.Expiry;
import com.github.benmanes.caffeine.cache.Ticker;
import java.time.Duration;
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
        StorableTypes.requireStorable(recordType);
        return new ExpiringStore<>(Caffeine.newBuilder()
                .maximumSize(properties.maxEntries())
                .ticker(ticker)
                .executor(Runnable::run)
                .expireAfter(new FromCreation<V>(properties.lifetime().toNanos()))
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
