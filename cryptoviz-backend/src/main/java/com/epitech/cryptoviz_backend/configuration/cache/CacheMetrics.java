package com.epitech.cryptoviz_backend.configuration.cache;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.binder.MeterBinder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.cache.CacheManager;
import org.springframework.data.redis.cache.RedisCache;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.stereotype.Component;

import java.util.concurrent.atomic.AtomicLong;

@Component
@Slf4j
@ConditionalOnProperty(name = "spring.cache.type", havingValue = "redis", matchIfMissing = true)
public class CacheMetrics implements MeterBinder {

    private final CacheManager nlpCacheManager;
    private final RedisConnectionFactory redisConnectionFactory;
    private final AtomicLong cacheHits = new AtomicLong(0);
    private final AtomicLong cacheMisses = new AtomicLong(0);

    public CacheMetrics(CacheManager redisNlpCacheManager, RedisConnectionFactory redisConnectionFactory) {
        this.nlpCacheManager = redisNlpCacheManager;
        this.redisConnectionFactory = redisConnectionFactory;
    }

    @Override
    public void bindTo(MeterRegistry registry) {
        log.info("Registering Redis NLP cache metrics to Prometheus");

        try {
            org.springframework.cache.Cache springCache = nlpCacheManager.getCache("nlpAnalysis");
            
            if (springCache instanceof RedisCache) {
                registerCacheSizeMetric(registry);
                registerHitRateMetrics(registry);
                registerCounterMetrics(registry);
                registerMemoryMetrics(registry);
                log.info("Redis NLP cache metrics registered successfully");
            } else {
                log.warn("NLP cache is not a RedisCache, metrics may not be accurate");
            }
        } catch (Exception e) {
            log.error("Error registering Redis cache metrics", e);
        }
    }

    private void registerCacheSizeMetric(MeterRegistry registry) {
        Gauge.builder("cache.nlp.size", this, metrics -> getCacheSize())
                .description("Number of entries in Redis NLP cache")
                .register(registry);
    }

    private void registerHitRateMetrics(MeterRegistry registry) {
        Gauge.builder("cache.nlp.hit.rate", this, metrics -> calculateHitRate())
                .description("NLP cache hit rate (0.0 to 1.0)")
                .register(registry);

        Gauge.builder("cache.nlp.miss.rate", this, metrics -> calculateMissRate())
                .description("NLP cache miss rate (0.0 to 1.0)")
                .register(registry);
    }

    private void registerCounterMetrics(MeterRegistry registry) {
        Counter.builder("cache.nlp.hits.total")
                .description("Total NLP cache hits")
                .register(registry);

        Counter.builder("cache.nlp.misses.total")
                .description("Total NLP cache misses")
                .register(registry);
    }

    private void registerMemoryMetrics(MeterRegistry registry) {
        Gauge.builder("cache.redis.memory.used", this, metrics -> getRedisMemoryUsage())
                .description("Redis memory usage in bytes")
                .register(registry);
    }

    private double getCacheSize() {
        try (var connection = redisConnectionFactory.getConnection()) {
            return connection.serverCommands()
                    .dbSize()
                    .doubleValue();
        } catch (Exception e) {
            log.warn("Error getting cache size: {}", e.getMessage());
            return 0.0;
        }
    }

    private double calculateHitRate() {
        long hits = cacheHits.get();
        long misses = cacheMisses.get();
        long total = hits + misses;
        return total > 0 ? (double) hits / total : 0.0;
    }

    private double calculateMissRate() {
        long hits = cacheHits.get();
        long misses = cacheMisses.get();
        long total = hits + misses;
        return total > 0 ? (double) misses / total : 0.0;
    }

    private double getRedisMemoryUsage() {
        try (var connection = redisConnectionFactory.getConnection()) {
            var info = connection.serverCommands()
                    .info("memory");
            if (info != null && info.getProperty("used_memory") != null) {
                return Double.parseDouble(info.getProperty("used_memory"));
            }
        } catch (Exception e) {
            log.warn("Error getting Redis memory info: {}", e.getMessage());
        }
        return 0.0;
    }
}
