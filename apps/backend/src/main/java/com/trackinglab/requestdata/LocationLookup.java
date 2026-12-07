package com.trackinglab.requestdata;

import java.net.InetAddress;
import java.util.Optional;

interface LocationLookup {

    Optional<Place> locate(InetAddress address);

    Optional<String> network(InetAddress address);
}
