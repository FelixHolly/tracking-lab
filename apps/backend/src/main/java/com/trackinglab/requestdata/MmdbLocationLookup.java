package com.trackinglab.requestdata;

import com.maxmind.db.Reader;
import java.io.Closeable;
import java.io.IOException;
import java.net.InetAddress;
import java.util.Map;
import java.util.Optional;

final class MmdbLocationLookup implements LocationLookup, Closeable {

    private final Reader cities;
    private final Reader networks;

    MmdbLocationLookup(Reader cities, Reader networks) {
        this.cities = cities;
        this.networks = networks;
    }

    @Override
    public Optional<Place> locate(InetAddress address) {
        Map<?, ?> entry = entryFor(cities, address);
        String city = text(entry, "city", "names", "en");
        String countryCode = text(entry, "country", "iso_code");
        return city == null && countryCode == null ? Optional.empty() : Optional.of(new Place(city, countryCode));
    }

    @Override
    public Optional<String> network(InetAddress address) {
        return Optional.ofNullable(text(entryFor(networks, address), "autonomous_system_organization"));
    }

    @Override
    public void close() throws IOException {
        try (networks) {
            cities.close();
        }
    }

    private static Map<?, ?> entryFor(Reader reader, InetAddress address) {
        try {
            return reader.get(address, Map.class);
        } catch (IOException | RuntimeException e) {
            return null;
        }
    }

    private static String text(Object node, String... path) {
        for (String key : path) {
            if (!(node instanceof Map<?, ?> map)) {
                return null;
            }
            node = map.get(key);
        }
        return node instanceof String value && !value.isBlank() ? value : null;
    }
}
