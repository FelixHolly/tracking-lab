package com.trackinglab.canvasfingerprint;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.Identifiers;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.time.Clock;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;

@Service
class CanvasFingerprintService {

    private static final Pattern FINGERPRINT = Pattern.compile("[0-9a-f]{64}");

    private final ExpiringStore<CanvasSightings> sightings;
    private final ExpiringStore<CanvasTabSightings> sightingsByTab;
    private final KeyedHasher hasher;
    private final Clock clock;
    private final Object[] locks = Stream.generate(Object::new).limit(64).toArray();

    CanvasFingerprintService(ExpiringStoreFactory stores, KeyedHasher hasher, Clock clock) {
        this.sightings = stores.create(CanvasSightings.class);
        // Without its record a tab would take its own sightings for someone else's, so the count starts over.
        this.sightingsByTab = stores.create(CanvasTabSightings.class, lost -> sightings.remove(lost.picture()));
        this.hasher = hasher;
        this.clock = clock;
    }

    /**
     * No stored value identifies the browser. The picture it drew does: whoever sends the same one
     * again is the same browser, or a device that draws exactly alike.
     */
    Optional<CanvasAnswer> seen(String fingerprint, String tab) {
        if (!isPicture(fingerprint) || !Identifiers.isIdentifier(tab)) {
            return Optional.empty();
        }
        KeyedHash picture = hasher.hash(fingerprint);
        KeyedHash tabKey = tabKey(fingerprint, tab);
        synchronized (lockOf(fingerprint, tab)) {
            CanvasSightings all = sightings.upsert(
                    picture,
                    () -> new CanvasSightings(1, clock.instant()),
                    before -> new CanvasSightings(before.count() + 1, before.since()));
            // A record from an earlier count is dropped, so the new one expires no sooner than its count.
            sightingsByTab.update(tabKey, own -> own.since().equals(all.since()) ? own : null);
            CanvasTabSightings own = sightingsByTab.upsert(
                    tabKey,
                    () -> new CanvasTabSightings(1, all.since(), picture),
                    before -> new CanvasTabSightings(before.count() + 1, before.since(), picture));
            return Optional.of(new CanvasAnswer(Math.max(0, all.count() - own.count()), own.count()));
        }
    }

    // Every browser that draws this picture shares the count, so a tab takes off only what it added,
    // and only from the count it added to.
    void forget(String fingerprint, String tab) {
        if (!isPicture(fingerprint) || !Identifiers.isIdentifier(tab)) {
            return;
        }
        synchronized (lockOf(fingerprint, tab)) {
            sightingsByTab
                    .take(tabKey(fingerprint, tab))
                    .ifPresent(own -> sightings.update(own.picture(), all -> {
                        if (!all.since().equals(own.since())) {
                            return all;
                        }
                        return all.count() > own.count()
                                ? new CanvasSightings(all.count() - own.count(), all.since())
                                : null;
                    }));
        }
    }

    // Two questions of one tab that overlap must not count the tab twice against itself.
    private Object lockOf(String fingerprint, String tab) {
        return locks[Math.floorMod((fingerprint + tab).hashCode(), locks.length)];
    }

    // Hashed together with the picture, so one tab's sightings of two pictures cannot be linked.
    private KeyedHash tabKey(String fingerprint, String tab) {
        return hasher.hash(fingerprint + "@" + tab);
    }

    private static boolean isPicture(String fingerprint) {
        return fingerprint != null && FINGERPRINT.matcher(fingerprint).matches();
    }
}
