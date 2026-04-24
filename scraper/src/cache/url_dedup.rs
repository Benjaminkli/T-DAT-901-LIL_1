use crate::cache::redis_cache::RedisCache;
use std::sync::Arc;
use tracing::{debug, error};

/// URL deduplication service using Redis
/// Tracks seen article URLs to avoid re-processing same content
pub struct UrlDeduplicator {
    redis: Arc<RedisCache>,
    ttl: u64, // TTL in seconds (default: 24 hours)
}

impl UrlDeduplicator {
    /// Create a new URL deduplicator
    ///
    /// # Arguments
    /// * `redis` - Redis cache instance
    /// * `ttl` - Time-to-live in seconds for deduplication entries
    pub fn new(redis: Arc<RedisCache>, ttl: u64) -> Self {
        Self { redis, ttl }
    }

    /// Check if a URL has been seen recently for a given source
    ///
    /// # Arguments
    /// * `source` - Source name (e.g., "coindesk", "cointelegraph")
    /// * `url` - Article URL to check
    ///
    /// # Returns
    /// * `Ok(true)` if URL was seen recently
    /// * `Ok(false)` if URL is new
    /// * `Err` if Redis operation failed
    pub async fn is_seen(&self, source: &str, url: &str) -> Result<bool, String> {
        let key = format!("seen_url:{}:{}", source, url);

        match self.redis.exists(&key).await {
            Ok(exists) => {
                if exists {
                    debug!("URL already seen: {} (source: {})", url, source);
                }
                Ok(exists)
            }
            Err(e) => {
                error!("Failed to check if URL is seen: {}", e);
                // Fail open: if Redis is down, assume URL is new
                Ok(false)
            }
        }
    }

    /// Mark a URL as seen for deduplication
    ///
    /// # Arguments
    /// * `source` - Source name
    /// * `url` - Article URL to mark as seen
    ///
    /// # Returns
    /// * `Ok(())` on success
    /// * `Err` if Redis operation failed
    pub async fn mark_seen(&self, source: &str, url: &str) -> Result<(), String> {
        let key = format!("seen_url:{}:{}", source, url);

        match self.redis.set_string(&key, "1", self.ttl).await {
            Ok(_) => {
                debug!("Marked URL as seen: {} (source: {}, TTL: {}s)", url, source, self.ttl);
                Ok(())
            }
            Err(e) => {
                error!("Failed to mark URL as seen: {}", e);
                Err(format!("Redis error: {}", e))
            }
        }
    }

    /// Get statistics about deduplication for a source
    ///
    /// This is a placeholder for future implementation that could track
    /// hit rates and deduplication effectiveness per source
    #[allow(dead_code)]
    pub async fn get_stats(&self, _source: &str) -> Result<DedupStats, String> {
        // TODO: Implement stats tracking if needed
        Ok(DedupStats {
            total_checked: 0,
            total_deduplicated: 0,
            dedup_rate: 0.0,
        })
    }
}

/// Deduplication statistics (placeholder for future use)
#[allow(dead_code)]
pub struct DedupStats {
    pub total_checked: u64,
    pub total_deduplicated: u64,
    pub dedup_rate: f64,
}

#[cfg(test)]
mod tests {
    use super::*;

    // Note: These tests require a running Redis instance
    // They are integration tests, not unit tests

    #[tokio::test]
    #[ignore] // Ignore by default as it requires Redis
    async fn test_url_deduplication() {
        let redis_url = "redis://localhost:6379";
        let redis = RedisCache::new(redis_url, true).await.unwrap();
        let deduplicator = UrlDeduplicator::new(Arc::new(redis), 60);

        let source = "test_source";
        let url = "https://example.com/article/123";

        // First check: should not be seen
        let is_seen = deduplicator.is_seen(source, url).await.unwrap();
        assert!(!is_seen, "URL should not be seen initially");

        // Mark as seen
        deduplicator.mark_seen(source, url).await.unwrap();

        // Second check: should be seen
        let is_seen = deduplicator.is_seen(source, url).await.unwrap();
        assert!(is_seen, "URL should be seen after marking");
    }
}
