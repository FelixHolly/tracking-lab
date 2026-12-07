package com.trackinglab.store;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.Test;

class KeyedHasherTest {

    private static final String ADDRESS = "203.0.113.7";

    @Test
    void sameValueSameHashWithinOneHasher() {
        KeyedHasher hasher = new KeyedHasher();
        assertThat(hasher.hash(ADDRESS)).isEqualTo(hasher.hash(ADDRESS));
        assertThat(hasher.hash(ADDRESS)).hasSameHashCodeAs(hasher.hash(ADDRESS));
        assertThat(hasher.hash(ADDRESS)).isNotEqualTo(hasher.hash("203.0.113.8"));
    }

    @Test
    void differentHashersDisagree() {
        assertThat(new KeyedHasher().hash(ADDRESS)).isNotEqualTo(new KeyedHasher().hash(ADDRESS));
    }

    @Test
    void hashDoesNotContainTheValue() {
        KeyedHash hash = new KeyedHasher().hash(ADDRESS);
        assertThat(hash.toString()).isEqualTo("KeyedHash");
        assertThat(KeyedHash.class.getDeclaredMethods())
                .filteredOn(method -> Modifier.isPublic(method.getModifiers()))
                .extracting(Method::getName)
                .containsExactlyInAnyOrder("equals", "hashCode", "toString");
    }
}
