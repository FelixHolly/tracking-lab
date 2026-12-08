package com.trackinglab.run;

import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.KeyedHasher;
import java.time.Duration;
import org.springframework.stereotype.Component;

@Component
public class RunStores {

    private final ExpiringStoreFactory stores;
    private final KeyedHasher hasher;

    RunStores(ExpiringStoreFactory stores, KeyedHasher hasher) {
        this.stores = stores;
        this.hasher = hasher;
    }

    public <V extends Record> RunStore<V> create(Class<V> recordType) {
        return new RunStore<>(stores.create(recordType), hasher);
    }

    public Duration lifetime() {
        return stores.lifetime();
    }
}
