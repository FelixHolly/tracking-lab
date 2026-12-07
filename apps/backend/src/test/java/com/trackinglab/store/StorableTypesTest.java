package com.trackinglab.store;

import java.time.Duration;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.trackinglab.site.SiteRole;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class StorableTypesTest {

    record Inner(KeyedHash hash, boolean arrived) {}

    record Good(KeyedHash id, Instant at, int visits, long total, boolean flag, SiteRole site, Inner inner) {}

    record Bad(String ip) {}

    record BadBytes(byte[] raw) {}

    record BadList(List<KeyedHash> hashes) {}

    record BadNested(Bad inner) {}

    @Test
    void acceptsHashesTimesCountersFlagsEnumsAndNestedRecords() {
        assertThatCode(() -> StorableTypes.requireStorable(Good.class)).doesNotThrowAnyException();
    }

    @Test
    void rejectsString() {
        assertThatThrownBy(() -> StorableTypes.requireStorable(Bad.class))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Bad")
                .hasMessageContaining("ip");
    }

    @Test
    void rejectsByteArrayAndCollections() {
        assertThatThrownBy(() -> StorableTypes.requireStorable(BadBytes.class))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> StorableTypes.requireStorable(BadList.class))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsARawValueInsideANestedRecord() {
        assertThatThrownBy(() -> StorableTypes.requireStorable(BadNested.class))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("ip");
    }

    @Test
    void theFactoryRefusesAnUnsafeRecord() {
        ExpiringStoreFactory factory = new ExpiringStoreFactory(
                new StoreProperties(Duration.ofMinutes(60), 10), new FakeTicker());
        assertThatThrownBy(() -> factory.create(Bad.class)).isInstanceOf(IllegalArgumentException.class);
    }
}
