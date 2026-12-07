package com.trackinglab.requestdata;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.InetAddress;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class RequestDataServiceTest {

    private static final LocationLookup HAMBURG = new LocationLookup() {
        @Override
        public Optional<Place> locate(InetAddress address) {
            return Optional.of(new Place("Hamburg", "DE"));
        }

        @Override
        public Optional<String> network(InetAddress address) {
            return Optional.of("Example Net");
        }
    };

    private final RequestDataService service = new RequestDataService(HAMBURG);
    private final RequestDataService withoutLookup = new RequestDataService(new NoLocationLookup());

    @Test
    void describesAnIpv4Request() {
        RequestData data = service.describe("203.0.113.7", "Mozilla/5.0", "de-DE,de;q=0.9", "1");

        assertThat(data)
                .isEqualTo(new RequestData(
                        "203.0.113.7", "IPv4", "Hamburg", "DE", "Example Net", "Mozilla/5.0", "de-DE,de;q=0.9", true));
    }

    @Test
    void describesAnIpv6Request() {
        RequestData data = service.describe("2001:db8::7", "Mozilla/5.0", "en", null);

        assertThat(data.ipAddress()).isEqualTo("2001:db8::7");
        assertThat(data.ipVersion()).isEqualTo("IPv6");
        assertThat(data.city()).isEqualTo("Hamburg");
    }

    @Test
    void mappedAddressIsReportedAsIpv4() {
        RequestData data = service.describe("::ffff:203.0.113.7", "", "", null);

        assertThat(data.ipAddress()).isEqualTo("203.0.113.7");
        assertThat(data.ipVersion()).isEqualTo("IPv4");
    }

    @Test
    void leavesOutWhatTheLookupDoesNotKnow() {
        RequestData data = withoutLookup.describe("203.0.113.7", "Mozilla/5.0", "en", null);

        assertThat(data.city()).isNull();
        assertThat(data.countryCode()).isNull();
        assertThat(data.network()).isNull();
        assertThat(data.ipAddress()).isEqualTo("203.0.113.7");
    }

    @Test
    void cutsLongHeadersAt512Characters() {
        String tooLong = "a".repeat(600);

        RequestData data = service.describe("203.0.113.7", tooLong, tooLong, null);

        assertThat(data.userAgent()).hasSize(512);
        assertThat(data.acceptLanguage()).hasSize(512);
    }

    @Test
    void missingHeadersBecomeEmptyStrings() {
        RequestData data = service.describe("203.0.113.7", null, null, null);

        assertThat(data.userAgent()).isEmpty();
        assertThat(data.acceptLanguage()).isEmpty();
    }

    @Test
    void globalPrivacyControlOnlyForOne() {
        assertThat(service.describe("203.0.113.7", "", "", "1").globalPrivacyControl())
                .isTrue();
        for (String other : new String[] {"0", "", "true", " 1"}) {
            assertThat(service.describe("203.0.113.7", "", "", other).globalPrivacyControl())
                    .as(other)
                    .isFalse();
        }
        assertThat(service.describe("203.0.113.7", "", "", null).globalPrivacyControl())
                .isFalse();
    }

    @Test
    void anUnparseableAddressDoesNotThrow() {
        RequestData data = service.describe("not-an-ip", "", "", null);

        assertThat(data.ipAddress()).isEqualTo("not-an-ip");
        assertThat(data.city()).isNull();
        assertThat(data.network()).isNull();
    }

    @Test
    void aHostNameIsNeverLookedUp() {
        RequestData data = service.describe("cafe.de", "", "", null);

        assertThat(data.ipAddress()).isEqualTo("cafe.de");
        assertThat(data.city()).isNull();
        assertThat(data.network()).isNull();
    }

    @Test
    void aMissingAddressBecomesAnEmptyString() {
        assertThat(service.describe(null, "", "", null).ipAddress()).isEmpty();
    }
}
