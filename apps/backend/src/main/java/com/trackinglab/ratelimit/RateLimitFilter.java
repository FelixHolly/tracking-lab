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
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
class RateLimitFilter extends OncePerRequestFilter {

    private static final String API_PREFIX = "/api/";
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
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith(API_PREFIX);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        KeyedHash address = hasher.hash(request.getRemoteAddr());
        int requests = requestsByAddress.get(address, ignored -> new AtomicInteger()).incrementAndGet();
        if (requests > requestsPerMinute) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader(HttpHeaders.RETRY_AFTER, "60");
            return;
        }
        chain.doFilter(request, response);
    }
}
