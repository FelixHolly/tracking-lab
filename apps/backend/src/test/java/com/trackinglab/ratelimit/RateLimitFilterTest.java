package com.trackinglab.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;

import com.trackinglab.store.FakeTicker;
import com.trackinglab.store.KeyedHasher;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class RateLimitFilterTest {

    private final FakeTicker ticker = new FakeTicker();
    private final RateLimitFilter filter =
            new RateLimitFilter(new KeyedHasher(), new RateLimitProperties(120), ticker);

    private record Outcome(int status, String retryAfter, boolean passedOn) {}

    private Outcome request(String address, String path) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", path);
        request.setRemoteAddr(address);
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();
        filter.doFilter(request, response, chain);
        return new Outcome(response.getStatus(), response.getHeader("Retry-After"), chain.getRequest() != null);
    }

    private void spend(String address, int count) throws Exception {
        for (int i = 0; i < count; i++) {
            assertThat(request(address, "/api/experiments/etag/resource").passedOn()).isTrue();
        }
    }

    @Test
    void allowsUpToTheLimit() throws Exception {
        spend("198.51.100.1", 120);
    }

    @Test
    void rejectsTheNextRequest() throws Exception {
        spend("198.51.100.1", 120);
        Outcome outcome = request("198.51.100.1", "/api/experiments/etag/resource");
        assertThat(outcome.status()).isEqualTo(429);
        assertThat(outcome.retryAfter()).isEqualTo("60");
        assertThat(outcome.passedOn()).isFalse();
    }

    @Test
    void countsAddressesSeparately() throws Exception {
        spend("198.51.100.1", 120);
        assertThat(request("198.51.100.1", "/api/x").status()).isEqualTo(429);
        assertThat(request("198.51.100.2", "/api/x").passedOn()).isTrue();
    }

    @Test
    void windowResetsAfterOneMinute() throws Exception {
        spend("198.51.100.1", 120);
        ticker.advance(Duration.ofMinutes(1));
        assertThat(request("198.51.100.1", "/api/x").passedOn()).isTrue();
    }

    @Test
    void limitsEveryPathSoNoSpellingOfAPathEscapes() throws Exception {
        spend("198.51.100.1", 120);
        for (String path : new String[] {"/", "/api;x=1/experiments", "//api/x", "/API/x", "/%61pi/x"}) {
            assertThat(request("198.51.100.1", path).status()).as(path).isEqualTo(429);
        }
    }

    @Test
    void ipv6AddressesInOneSubnetShareALimit() throws Exception {
        spend("2001:db8:1:2::1", 120);
        assertThat(request("2001:db8:1:2:ffff:ffff:ffff:ffff", "/api/x").status()).isEqualTo(429);
        assertThat(request("2001:db8:1:3::1", "/api/x").passedOn()).isTrue();
    }

    @Test
    void anUnparseableAddressIsStillLimited() throws Exception {
        spend("not-an-address", 120);
        assertThat(request("not-an-address", "/api/x").status()).isEqualTo(429);
    }
}
