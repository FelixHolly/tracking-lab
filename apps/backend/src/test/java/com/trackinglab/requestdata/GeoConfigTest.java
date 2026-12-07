package com.trackinglab.requestdata;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class GeoConfigTest {

    private final GeoConfig config = new GeoConfig();

    @Test
    void fallsBackWhenNothingIsConfigured() {
        assertThat(config.locationLookup(new GeoProperties(null, null))).isInstanceOf(NoLocationLookup.class);
    }

    @Test
    void fallsBackWhenFilesAreMissing(@TempDir Path folder) {
        GeoProperties properties = new GeoProperties(folder.resolve("city.mmdb"), folder.resolve("asn.mmdb"));

        assertThat(config.locationLookup(properties)).isInstanceOf(NoLocationLookup.class);
    }

    @Test
    void fallsBackWhenAFileIsNotADatabase(@TempDir Path folder) throws IOException {
        Path city = Files.writeString(folder.resolve("city.mmdb"), "not a database");
        Path asn = Files.writeString(folder.resolve("asn.mmdb"), "not a database");

        assertThat(config.locationLookup(new GeoProperties(city, asn))).isInstanceOf(NoLocationLookup.class);
    }
}
