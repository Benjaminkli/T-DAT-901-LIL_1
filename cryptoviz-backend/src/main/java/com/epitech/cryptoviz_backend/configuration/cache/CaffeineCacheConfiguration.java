package com.epitech.cryptoviz_backend.configuration.cache;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

// @Configuration - Disabled in favor of Redis cache
public class CaffeineCacheConfiguration {

    @Bean
    public Caffeine caffeineShortExpiration() {
        return Caffeine.newBuilder()
                .expireAfterWrite(1, TimeUnit.MINUTES);
    }

    @Bean
    public Caffeine caffeineMediumExpiration() {
        return Caffeine.newBuilder()
                .expireAfterWrite(10, TimeUnit.MINUTES);
    }

    @Bean
    public Caffeine caffeineLongExpiration() {
        return Caffeine.newBuilder()
                .expireAfterWrite(1, TimeUnit.HOURS);
    }

    @Bean
    public Caffeine caffeineVeryLongExpiration() {
        return Caffeine.newBuilder()
                .expireAfterWrite(6, TimeUnit.HOURS);
    }

    @Bean
    public Caffeine caffeineNlpCache() {
        return Caffeine.newBuilder()
                .maximumSize(10_000)
                .expireAfterWrite(24, TimeUnit.HOURS)
                .recordStats();
    }
}
