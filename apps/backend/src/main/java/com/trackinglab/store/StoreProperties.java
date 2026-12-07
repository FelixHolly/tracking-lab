package com.trackinglab.store;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("trackinglab.store")
record StoreProperties(Duration lifetime, long maxEntries) {

    private static final Duration LONGEST_LIFETIME = Duration.ofMinutes(60);

    StoreProperties {
        if (lifetime == null || lifetime.isZero() || lifetime.isNegative() || lifetime.compareTo(LONGEST_LIFETIME) > 0) {
            throw new IllegalArgumentException("trackinglab.store.lifetime must be above zero and at most 60 minutes");
        }
        if (maxEntries < 1) {
            throw new IllegalArgumentException("trackinglab.store.max-entries must be at least 1");
        }
    }
}
