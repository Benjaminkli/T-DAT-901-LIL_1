package com.epitech.cryptoviz_backend.configuration;

import com.epitech.cryptoviz_backend.service.cache.MarketDataCacheService;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

import static org.mockito.Mockito.mock;

@TestConfiguration
public class TestRedisConfiguration {

    @Bean
    @Primary
    public MarketDataCacheService marketDataCacheService() {
        return mock(MarketDataCacheService.class);
    }
}
