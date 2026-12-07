package com.trackinglab.etag;

import com.trackinglab.store.ExpiringStore;
import com.trackinglab.store.ExpiringStoreFactory;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
class EtagService {

    private static final Pattern TOKEN = Pattern.compile("[A-Za-z0-9_-]{22}");
    private static final Pattern VALIDATOR = Pattern.compile("\"(" + TOKEN.pattern() + ")\"");

    private final SecureRandom random = new SecureRandom();
    private final ExpiringStore<EtagSighting> sightings;
    private final KeyedHasher hasher;

    EtagService(ExpiringStoreFactory stores, KeyedHasher hasher) {
        this.sightings = stores.create(EtagSighting.class);
        this.hasher = hasher;
    }

    /**
     * The browser sends back, as If-None-Match, the ETag it stored with its cached copy.
     * A value we know means the same browser has returned.
     */
    EtagExchange exchange(String ifNoneMatch) {
        Optional<String> presented = tokenIn(ifNoneMatch);
        if (presented.isPresent() && countVisit(presented.get())) {
            return new EtagExchange(presented.get(), true);
        }
        String token = newToken();
        sightings.upsert(hasher.hash(token), () -> new EtagSighting(1, false), existing -> existing);
        return new EtagExchange(token, false);
    }

    Optional<EtagSighting> sighting(String token) {
        return keyOf(token).flatMap(sightings::find);
    }

    void forget(String token) {
        keyOf(token).ifPresent(sightings::remove);
    }

    private boolean countVisit(String token) {
        KeyedHash key = hasher.hash(token);
        if (sightings.find(key).isEmpty()) {
            return false;
        }
        sightings.upsert(key, () -> new EtagSighting(1, false), seen -> new EtagSighting(seen.visits() + 1, true));
        return true;
    }

    private Optional<KeyedHash> keyOf(String token) {
        return token != null && TOKEN.matcher(token).matches() ? Optional.of(hasher.hash(token)) : Optional.empty();
    }

    private static Optional<String> tokenIn(String ifNoneMatch) {
        if (ifNoneMatch == null) {
            return Optional.empty();
        }
        Matcher matcher = VALIDATOR.matcher(ifNoneMatch);
        return matcher.matches() ? Optional.of(matcher.group(1)) : Optional.empty();
    }

    private String newToken() {
        byte[] bytes = new byte[16];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
