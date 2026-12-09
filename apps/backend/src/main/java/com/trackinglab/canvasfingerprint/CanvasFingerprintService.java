package com.trackinglab.canvasfingerprint;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
class CanvasFingerprintService {

    private static final Pattern FINGERPRINT = Pattern.compile("[0-9a-f]{64}");

    private final ExpiringStore<CanvasSightings> sightings;
    private final KeyedHasher hasher;

    CanvasFingerprintService(ExpiringStoreFactory stores, KeyedHasher hasher) {
        this.sightings = stores.create(CanvasSightings.class);
        this.hasher = hasher;
    }

    /**
     * Nothing was stored in the browser. The picture it drew is the identifier: whoever sends
     * the same one again is the same browser, or a device that draws exactly alike.
     */
    OptionalInt seen(String fingerprint) {
        Optional<KeyedHash> key = keyOf(fingerprint);
        if (key.isEmpty()) {
            return OptionalInt.empty();
        }
        CanvasSightings counted = sightings.upsert(
                key.get(), () -> new CanvasSightings(1), before -> new CanvasSightings(before.count() + 1));
        return OptionalInt.of(counted.count() - 1);
    }

    // Every browser that draws this picture shares the count, so a visitor takes off only their own.
    void forget(String fingerprint, int own) {
        if (own < 1) {
            return;
        }
        keyOf(fingerprint)
                .ifPresent(key -> sightings.update(
                        key, counted -> counted.count() > own ? new CanvasSightings(counted.count() - own) : null));
    }

    private Optional<KeyedHash> keyOf(String fingerprint) {
        return fingerprint != null && FINGERPRINT.matcher(fingerprint).matches()
                ? Optional.of(hasher.hash(fingerprint))
                : Optional.empty();
    }
}
