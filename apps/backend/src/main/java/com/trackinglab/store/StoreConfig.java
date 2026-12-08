package com.trackinglab.store;

import com.github.benmanes.caffeine.cache.Ticker;
import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class StoreConfig {

    @Bean
    Ticker ticker() {
        return Ticker.systemTicker();
    }

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
