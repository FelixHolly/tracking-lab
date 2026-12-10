package com.trackinglab.canvasfingerprint;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.Identifiers;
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
    private final ExpiringStore<CanvasTabSightings> sightingsByTab;
    private final KeyedHasher hasher;
    private final Clock clock;

    CanvasFingerprintService(ExpiringStoreFactory stores, KeyedHasher hasher, Clock clock) {
        this.sightings = stores.create(CanvasSightings.class);
        this.sightingsByTab = stores.create(CanvasTabSightings.class);
        this.hasher = hasher;
        this.clock = clock;
    }

    /**
     * Nothing was stored in the browser. The picture it drew is the identifier: whoever sends
     * the same one again is the same browser, or a device that draws exactly alike.
     */
    Optional<CanvasAnswer> seen(String fingerprint, String tab) {
        if (!isPicture(fingerprint) || !Identifiers.isIdentifier(tab)) {
            return Optional.empty();
        }
        CanvasSightings all = sightings.upsert(
                hasher.hash(fingerprint),
                () -> new CanvasSightings(1, clock.instant()),
                before -> new CanvasSightings(before.count() + 1, before.since()));
        KeyedHash tabKey = tabKey(fingerprint, tab);
        // A record of an earlier count goes first, so that the new one lives as long as its count.
        sightingsByTab.update(tabKey, own -> own.since().equals(all.since()) ? own : null);
        CanvasTabSightings own = sightingsByTab.upsert(
                tabKey,
                () -> new CanvasTabSightings(1, all.since()),
                before -> new CanvasTabSightings(before.count() + 1, before.since()));
        return Optional.of(new CanvasAnswer(Math.max(0, all.count() - own.count()), own.count()));
    }

    // Every browser that draws this picture shares the count, so a tab takes off only what it added,
    // and only from the count it added to.
    void forget(String fingerprint, String tab) {
        if (!isPicture(fingerprint) || !Identifiers.isIdentifier(tab)) {
            return;
        }
        sightingsByTab
                .take(tabKey(fingerprint, tab))
                .ifPresent(own -> sightings.update(hasher.hash(fingerprint), all -> {
                    if (!all.since().equals(own.since())) {
                        return all;
                    }
                    return all.count() > own.count()
                            ? new CanvasSightings(all.count() - own.count(), all.since())
                            : null;
                }));
    }

    // Hashed together with the picture, so one tab's sightings of two pictures cannot be linked.
    private KeyedHash tabKey(String fingerprint, String tab) {
        return hasher.hash(fingerprint + "@" + tab);
    }

    private static boolean isPicture(String fingerprint) {
        return fingerprint != null && FINGERPRINT.matcher(fingerprint).matches();
    }
}
