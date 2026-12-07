package com.trackinglab.store;

import java.util.Arrays;

public final class KeyedHash {

    private final byte[] digest;

    KeyedHash(byte[] digest) {
        this.digest = digest.clone();
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof KeyedHash that && Arrays.equals(digest, that.digest);
    }

    @Override
    public int hashCode() {
        return Arrays.hashCode(digest);
    }

    @Override
    public String toString() {
        return "KeyedHash";
    }
}
