package com.epitech.cryptoviz_backend.configuration.cache;

import com.github.benmanes.caffeine.cache.Caffeine;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

// @Configuration - Disabled in favor of Redis cache
@RequiredArgsConstructor
public class CaffeineCache {

    private final Caffeine caffeineShortExpiration;
    private final Caffeine caffeineMediumExpiration;
    private final Caffeine caffeineLongExpiration;
    private final Caffeine caffeineVeryLongExpiration;
    private final Caffeine caffeineNlpCache;

    @Bean
    @Primary
    public CaffeineCacheManager caffeineShortExpirationCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(caffeineShortExpiration);
        return cacheManager;
    }

    @Bean
    public CaffeineCacheManager caffeineMediumExpirationCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(caffeineMediumExpiration);
        return cacheManager;
    }

    @Bean
    public CaffeineCacheManager caffeineLongExpirationCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(caffeineLongExpiration);
        return cacheManager;
    }

    @Bean
    public CaffeineCacheManager caffeineVeryLongExpirationCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(caffeineVeryLongExpiration);
        return cacheManager;
    }

    @Bean
    public CaffeineCacheManager caffeineNlpCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(caffeineNlpCache);
        return cacheManager;
    }

}