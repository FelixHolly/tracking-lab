package com.trackinglab.store;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import org.junit.jupiter.api.Test;

class StorePropertiesTest {

    @Test
    void rejectsLifetimeAboveSixtyMinutes() {
        assertThatThrownBy(() -> new StoreProperties(Duration.ofMinutes(61), 10))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsZeroLifetime() {
        assertThatThrownBy(() -> new StoreProperties(Duration.ZERO, 10)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new StoreProperties(null, 10)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsZeroEntries() {
        assertThatThrownBy(() -> new StoreProperties(Duration.ofMinutes(60), 0))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void acceptsSixtyMinutes() {
        assertThatCode(() -> new StoreProperties(Duration.ofMinutes(60), 1)).doesNotThrowAnyException();
    }
}
