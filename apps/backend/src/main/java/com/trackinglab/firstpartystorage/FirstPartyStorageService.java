package com.trackinglab.firstpartystorage;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.Identifiers;
import com.trackinglab.store.KeyedHasher;
import java.util.Optional;
import org.springframework.stereotype.Service;

/**
 * A cookie is a small text the server hands to the browser. The browser sends it back with
 * every later request to the same address, and that is all it takes to recognise a visitor.
 */
@Service
class FirstPartyStorageService {

    private final ExpiringStore<CookieVisits> visitsByCookie;
    private final KeyedHasher hasher;

    FirstPartyStorageService(ExpiringStoreFactory stores, KeyedHasher hasher) {
        this.visitsByCookie = stores.create(CookieVisits.class);
        this.hasher = hasher;
    }

    StorageVisit visit(String presentedCookie) {
        Optional<CookieVisits> counted = known(presentedCookie)
                .flatMap(number -> visitsByCookie.update(hasher.hash(number), seen -> new CookieVisits(seen.visits() + 1)));
        if (counted.isPresent()) {
            return new StorageVisit(presentedCookie, counted.get().visits(), true);
        }
        // Only a hash of the number is kept. The number itself lives in the visitor's browser alone.
        String number = Identifiers.random();
        visitsByCookie.upsert(hasher.hash(number), () -> new CookieVisits(1), existing -> existing);
        return new StorageVisit(number, 1, false);
    }

    void forget(String presentedCookie) {
        known(presentedCookie).map(hasher::hash).ifPresent(visitsByCookie::remove);
    }

    private static Optional<String> known(String presentedCookie) {
        return Optional.ofNullable(presentedCookie).filter(Identifiers::isIdentifier);
    }
}
