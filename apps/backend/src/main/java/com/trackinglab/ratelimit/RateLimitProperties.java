package com.trackinglab.ratelimit;

import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("trackinglab.rate-limit")
record RateLimitProperties(@Min(1) int requestsPerMinute) {}
