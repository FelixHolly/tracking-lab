package com.trackinglab.ratelimit;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.Ticker;
import com.trackinglab.store.KeyedHash;
import com.trackinglab.store.KeyedHasher;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
class RateLimitFilter extends OncePerRequestFilter {

    private static final Pattern IPV6_LITERAL = Pattern.compile("[0-9A-Fa-f:.]*:[0-9A-Fa-f:.]*");
    private static final int SUBNET_BYTES = 8;
    private static final long MAX_ADDRESSES = 100_000;

    private final KeyedHasher hasher;
    private final int requestsPerMinute;
    private final Cache<KeyedHash, AtomicInteger> requestsByAddress;

    RateLimitFilter(KeyedHasher hasher, RateLimitProperties properties, Ticker ticker) {
        this.hasher = hasher;
        this.requestsPerMinute = properties.requestsPerMinute();
        this.requestsByAddress = Caffeine.newBuilder()
                .maximumSize(MAX_ADDRESSES)
                .ticker(ticker)
                .executor(Runnable::run)
                .expireAfterWrite(Duration.ofMinutes(1))
                .build();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        KeyedHash address = hasher.hash(limitKey(request.getRemoteAddr()));
        int requests = requestsByAddress.get(address, ignored -> new AtomicInteger()).incrementAndGet();
        if (requests > requestsPerMinute) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader(HttpHeaders.RETRY_AFTER, "60");
            return;
        }
        chain.doFilter(request, response);
    }

    // One IPv6 customer usually holds a whole /64, so the limit counts per subnet there.
    private static String limitKey(String remoteAddress) {
        if (remoteAddress == null || !IPV6_LITERAL.matcher(remoteAddress).matches()) {
            return String.valueOf(remoteAddress);
        }
        try {
            byte[] bytes = InetAddress.getByName(remoteAddress).getAddress();
            return bytes.length == 16
                    ? HexFormat.of().formatHex(bytes, 0, SUBNET_BYTES)
                    : remoteAddress;
        } catch (UnknownHostException e) {
            return remoteAddress;
        }
    }
}
