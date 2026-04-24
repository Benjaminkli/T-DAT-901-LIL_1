package com.epitech.cryptoviz_backend.configuration;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

import java.util.concurrent.TimeUnit;

@TestConfiguration
@EnableCaching
@ConditionalOnProperty(name = "spring.cache.type", havingValue = "caffeine")
public class TestCacheConfig {

    @Bean
    @Primary
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager(
            "userByEmail",
            "marketDataBySymbol",
            "marketDataBySymbolInterval",
            "marketDataBySymbolTimeRange",
            "cryptoInfo",
            "allCryptos",
            "cryptoDayInfo",
            "latestAnalysisByCrypto",
            "nlp"
        );

        cacheManager.setCaffeine(Caffeine.newBuilder()
            .expireAfterWrite(30, TimeUnit.MINUTES)
            .maximumSize(1000));

        return cacheManager;
    }

    // Create empty beans for all Redis cache managers to satisfy dependencies
    @Bean
    public CacheManager redisShortExpirationCacheManager() {
        return cacheManager();
    }

    @Bean
    public CacheManager redisMediumExpirationCacheManager() {
        return cacheManager();
    }

    @Bean
    public CacheManager redisLongExpirationCacheManager() {
        return cacheManager();
    }

    @Bean
    public CacheManager redisDailyExpirationCacheManager() {
        return cacheManager();
    }

    @Bean
    public CacheManager redisNlpCacheManager() {
        return cacheManager();
    }
}
