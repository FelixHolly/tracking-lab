package com.trackinglab.store;

import java.time.Duration;

public final class StoreTesting {

    private StoreTesting() {}

    public static ExpiringStoreFactory factory(FakeTicker ticker) {
        return new ExpiringStoreFactory(new StoreProperties(Duration.ofMinutes(60), 1000), ticker);
    }
}
