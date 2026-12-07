package com.trackinglab.requestdata;

import java.net.InetAddress;
import java.util.Optional;

final class NoLocationLookup implements LocationLookup {

    @Override
    public Optional<Place> locate(InetAddress address) {
        return Optional.empty();
    }

    @Override
    public Optional<String> network(InetAddress address) {
        return Optional.empty();
    }
}
