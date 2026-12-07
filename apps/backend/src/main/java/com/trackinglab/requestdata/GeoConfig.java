package com.trackinglab.requestdata;

import com.maxmind.db.Reader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Slf4j
@Configuration
class GeoConfig {

    @Bean
    LocationLookup locationLookup(GeoProperties properties) {
        Path cities = properties.cityDatabase();
        Path networks = properties.asnDatabase();
        if (cities == null || networks == null) {
            log.info("Location lookup is off: no database files are configured");
            return new NoLocationLookup();
        }
        for (Path file : new Path[] {cities, networks}) {
            if (!Files.isReadable(file)) {
                log.warn("Location lookup is off: {} is missing", file);
                return new NoLocationLookup();
            }
        }
        try {
            return open(cities, networks);
        } catch (IOException e) {
            log.warn("Location lookup is off: {} or {} is not a readable database", cities, networks);
            return new NoLocationLookup();
        }
    }

    private static MmdbLocationLookup open(Path cities, Path networks) throws IOException {
        Reader cityReader = new Reader(cities.toFile());
        try {
            return new MmdbLocationLookup(cityReader, new Reader(networks.toFile()));
        } catch (IOException e) {
            cityReader.close();
            throw e;
        }
    }
}
