package com.trackinglab.canvasfingerprint;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.time.Clock;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
class CanvasFingerprintService {

    private static final Pattern FINGERPRINT = Pattern.compile("[0-9a-f]{64}");

    private final ExpiringStore<CanvasSightings> sightings;
    private final KeyedHasher hasher;
    private final Clock clock;

    CanvasFingerprintService(ExpiringStoreFactory stores, KeyedHasher hasher, Clock clock) {
        this.sightings = stores.create(CanvasSightings.class);
        this.hasher = hasher;
        this.clock = clock;
    }

    /**
     * Nothing was stored in the browser. The picture it drew is the identifier: whoever sends
     * the same one again is the same browser, or a device that draws exactly alike.
     */
    Optional<CanvasAnswer> seen(String fingerprint) {
        return keyOf(fingerprint).map(key -> {
            CanvasSightings counted = sightings.upsert(
                    key,
                    () -> new CanvasSightings(1, clock.instant()),
                    before -> new CanvasSightings(before.count() + 1, before.since()));
            return new CanvasAnswer(counted.count() - 1, counted.since().toEpochMilli());
        });
    }

    // Every browser that draws this picture shares the count, so a visitor takes off only their own,
    // and only from the count they were part of.
    void forget(String fingerprint, long since, int own) {
        if (own < 1) {
            return;
        }
        keyOf(fingerprint).ifPresent(key -> sightings.update(key, counted -> {
            if (counted.since().toEpochMilli() != since) {
                return counted;
            }
            return counted.count() > own ? new CanvasSightings(counted.count() - own, counted.since()) : null;
        }));
    }

    private Optional<KeyedHash> keyOf(String fingerprint) {
        return fingerprint != null && FINGERPRINT.matcher(fingerprint).matches()
                ? Optional.of(hasher.hash(fingerprint))
                : Optional.empty();
    }
}
