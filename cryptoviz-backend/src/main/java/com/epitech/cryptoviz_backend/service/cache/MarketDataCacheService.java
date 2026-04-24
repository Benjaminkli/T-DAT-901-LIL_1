package com.epitech.cryptoviz_backend.service.cache;

import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class MarketDataCacheService {

    private static final String CACHE_KEY_PREFIX = "market_data:latest:";
    private static final long CACHE_TTL_HOURS = 24;

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    public void cacheLatestMarketData(MarketDataDocument marketData) {
        try {
            String key = CACHE_KEY_PREFIX + marketData.getSymbol();
            String value = objectMapper.writeValueAsString(marketData);
            redisTemplate.opsForValue().set(key, value, CACHE_TTL_HOURS, TimeUnit.HOURS);
            log.debug("Cached latest market data for symbol: {}", marketData.getSymbol());
        } catch (JsonProcessingException e) {
            log.error("Error caching market data for symbol: {}", marketData.getSymbol(), e);
        }
    }

    public MarketDataDocument getLatestMarketData(String symbol) {
        try {
            String key = CACHE_KEY_PREFIX + symbol;
            String value = redisTemplate.opsForValue().get(key);
            if (value != null) {
                return objectMapper.readValue(value, MarketDataDocument.class);
            }
        } catch (JsonProcessingException e) {
            log.error("Error reading cached market data for symbol: {}", symbol, e);
        }
        return null;
    }
}
