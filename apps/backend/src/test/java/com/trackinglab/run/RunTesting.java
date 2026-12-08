package com.trackinglab.run;

import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import com.trackinglab.store.StoreTesting;

public final class RunTesting {

    private RunTesting() {}

    public static RunStores stores(FakeTicker ticker) {
        return new RunStores(StoreTesting.factory(ticker), new KeyedHasher());
    }
}
