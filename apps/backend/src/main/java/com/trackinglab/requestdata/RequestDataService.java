package com.trackinglab.requestdata;

import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

/**
 * Everything here comes from one ordinary request. Nothing is stored and nothing is logged:
 * the answer goes back to the browser that asked and is then gone.
 */
@Service
class RequestDataService {

    private static final Pattern ADDRESS_LITERAL = Pattern.compile("\\d{1,3}(\\.\\d{1,3}){3}|[0-9A-Fa-f:.]*:[0-9A-Fa-f:.]*");
    private static final int LONGEST_HEADER = 512;

    private final LocationLookup lookup;

    RequestDataService(LocationLookup lookup) {
        this.lookup = lookup;
    }

    RequestData describe(String remoteAddress, String userAgent, String acceptLanguage, String secGpc) {
        Optional<InetAddress> address = parse(remoteAddress);
        Optional<Place> place = address.flatMap(lookup::locate);
        return new RequestData(
                address.map(InetAddress::getHostAddress)
                        .filter(parsed -> !parsed.contains(":"))
                        .orElse(remoteAddress == null ? "" : remoteAddress),
                address.filter(Inet6Address.class::isInstance).isPresent() ? "IPv6" : "IPv4",
                place.map(Place::city).orElse(null),
                place.map(Place::countryCode).orElse(null),
                address.flatMap(lookup::network).orElse(null),
                shortened(userAgent),
                shortened(acceptLanguage),
                "1".equals(secGpc));
    }

    // Only an address literal gets this far, and for a literal getByName asks no name server.
    private static Optional<InetAddress> parse(String remoteAddress) {
        if (remoteAddress == null || !ADDRESS_LITERAL.matcher(remoteAddress).matches()) {
            return Optional.empty();
        }
        try {
            return Optional.of(InetAddress.getByName(remoteAddress));
        } catch (UnknownHostException e) {
            return Optional.empty();
        }
    }

    private static String shortened(String header) {
        if (header == null) {
            return "";
        }
        return header.length() > LONGEST_HEADER ? header.substring(0, LONGEST_HEADER) : header;
    }
}
