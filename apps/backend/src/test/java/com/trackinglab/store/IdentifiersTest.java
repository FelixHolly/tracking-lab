package com.trackinglab.store;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class IdentifiersTest {

    @Test
    void randomMatchesTheFormat() {
        assertThat(Identifiers.random()).matches("^[A-Za-z0-9_-]{22}$");
        assertThat(Identifiers.isIdentifier(Identifiers.random())).isTrue();
    }

    @Test
    void twoRandomValuesDiffer() {
        assertThat(Identifiers.random()).isNotEqualTo(Identifiers.random());
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(
            strings = {
                "k3f9Qw2LxT0aBc8dEfGhI",
                "k3f9Qw2LxT0aBc8dEfGhIjk",
                "k3f9Qw2LxT0aBc8dEfGh/j",
                "k3f9Qw2LxT0aBc8dEfGh+j",
                "k3f9Qw2LxT0aBc8dEfGh=j",
                "k3f9Qw2LxT0aBc8dEfGh j",
                "k3f9Qw2LxT0aBc8dEfGhIj\n"
            })
    void rejectsEverythingElse(String value) {
        assertThat(Identifiers.isIdentifier(value)).isFalse();
    }
}
