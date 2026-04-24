use crate::cache::redis_cache::RedisCache;
use redis::Value;
use std::sync::Arc;
use std::time::Duration;
use tokio::time::sleep;
use tracing::{debug, warn};
use url::Url;

/// A domain-based rate limiter that tracks and limits requests per domain using Redis
pub struct DomainRateLimiter {
    redis_cache: Arc<RedisCache>,
    requests_per_minute: u64,
    enabled: bool,
}

impl DomainRateLimiter {
    /// Creates a new domain-based rate limiter with Redis backend
    ///
    /// # Parameters
    /// * `redis_cache` - Redis cache instance for distributed rate limiting
    /// * `requests_per_minute` - Maximum number of requests allowed per minute per domain
    pub fn new(redis_cache: Arc<RedisCache>, requests_per_minute: u64) -> Self {
        let enabled = redis_cache.is_enabled();
        if !enabled {
            warn!("Rate limiter will use local fallback (Redis disabled)");
        }

        Self {
            redis_cache,
            requests_per_minute: requests_per_minute.max(1), // At least 1 request per minute
            enabled,
        }
    }

    /// Extracts the domain from a URL
    fn extract_domain(url: &str) -> Option<String> {
        Url::parse(url)
            .ok()
            .and_then(|u| u.host_str().map(|h| h.to_string()))
    }

    /// Waits until a request is allowed for the given URL's domain using Redis atomic operations
    ///
    /// Uses sliding window counter algorithm with Redis:
    /// - Key: "ratelimit:{domain}"
    /// - Value: request count
    /// - TTL: 60 seconds (sliding window)
    ///
    /// # Parameters
    /// * `url` - The URL to check rate limiting for
    /// * `_source` - The source name (reserved for future metrics tracking)
    ///
    /// # Returns
    /// * `Ok(())` once the request is allowed
    pub async fn wait_for_permit(&self, url: &str, _source: &str) -> Result<(), ()> {
        let domain = match Self::extract_domain(url) {
            Some(d) => d,
            None => {
                // If we can't parse domain, don't rate limit
                return Ok(());
            }
        };

        if !self.enabled {
            // Fallback: simple delay without distributed coordination
            sleep(Duration::from_millis(1000 / self.requests_per_minute)).await;
            return Ok(());
        }

        let key = format!("ratelimit:{}", domain);
        let window_seconds = 60u64;

        loop {
            debug!("Checking rate limit for domain: {}", domain);

            // Try to increment counter atomically
            match self.try_acquire(&key, window_seconds).await {
                Ok((true, _)) => {
                    debug!("Rate limit check passed for domain: {}", domain);
                    return Ok(());
                }
                Ok((false, ttl_ms)) => {
                    // Rate limit exceeded, wait for TTL instead of polling
                    let wait_time = if ttl_ms > 0 {
                        Duration::from_millis(ttl_ms)
                    } else {
                        // Fallback to 100ms if TTL not available
                        Duration::from_millis(100)
                    };
                    debug!(
                        "Rate limit exceeded for domain: {}, waiting for {}ms",
                        domain,
                        wait_time.as_millis()
                    );
                    sleep(wait_time).await;
                    // After TTL expires, try again (should succeed)
                    continue;
                }
                Err(e) => {
                    warn!("Redis rate limit check failed: {}, allowing request", e);
                    // On Redis error, allow request (fail open)
                    return Ok(());
                }
            }
        }
    }

    /// Attempts to acquire a permit using Redis INCR with TTL
    ///
    /// Returns:
    /// - Ok((true, 0)) if permit acquired
    /// - Ok((false, ttl_ms)) if rate limit exceeded, with remaining TTL in milliseconds
    /// - Err if Redis operation failed
    async fn try_acquire(&self, key: &str, window_seconds: u64) -> Result<(bool, u64), String> {
        let lua_script = r#"
        local key = KEYS[1]
        local limit = tonumber(ARGV[1])
        local window = tonumber(ARGV[2])

        local current = redis.call('INCR', key)
        if current == 1 then
            redis.call('EXPIRE', key, window)
        end

        if current <= limit then
            return {1, 0}
        else
            local ttl = redis.call('TTL', key)
            return {0, ttl * 1000}
        end
    "#;

        match self
            .redis_cache
            .eval_script(
                lua_script,
                &[key],
                &[
                    &self.requests_per_minute.to_string(),
                    &window_seconds.to_string(),
                ],
            )
            .await
        {
            Ok(result) => {
                if result.len() == 2 {
                    let allowed = match result[0] {
                        Value::Int(v) => v == 1,
                        _ => false,
                    };
                    let ttl_ms = match result[1] {
                        Value::Int(v) => v as u64,
                        _ => 100,
                    };
                    Ok((allowed, ttl_ms))
                } else {
                    Ok((false, 0))
                }
            }
            Err(e) => {
                warn!("Redis rate limiter error: {}", e);
                Err(e)
            }
        }
    }
    ///
    /// # Parameters
    /// * `url` - The URL to check rate limiting for
    ///
    /// # Returns
    /// * `true` if the request would be allowed immediately
    pub fn check_available(&self, url: &str) -> bool {
        let domain = match Self::extract_domain(url) {
            Some(d) => d,
            None => return true,
        };

        if !self.enabled {
            return true; // Always available in fallback mode
        }

        let key = format!("ratelimit:{}", domain);

        // Synchronous check (blocking)
        tokio::task::block_in_place(|| {
            tokio::runtime::Handle::current().block_on(async {
                match self.redis_cache.get_string(&key).await {
                    Ok(Some(count_str)) => count_str
                        .parse::<u64>()
                        .ok()
                        .map(|count| count < self.requests_per_minute)
                        .unwrap_or(true),
                    _ => true, // If key doesn't exist or error, consider available
                }
            })
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_extract_domain() {
        assert_eq!(
            DomainRateLimiter::extract_domain("https://example.com/path"),
            Some("example.com".to_string())
        );
        assert_eq!(
            DomainRateLimiter::extract_domain("http://sub.example.com:8080/path?query=1"),
            Some("sub.example.com".to_string())
        );
        assert_eq!(DomainRateLimiter::extract_domain("not a url"), None);
    }

    #[tokio::test]
    async fn test_rate_limiter_allows_requests_disabled() {
        // Test with Redis disabled (fallback mode)
        let cache = RedisCache::new("redis://localhost:6379", false)
            .await
            .unwrap();
        let limiter = DomainRateLimiter::new(Arc::new(cache), 60);

        // First request should be immediate (with small delay)
        let result = limiter
            .wait_for_permit("https://example.com/page1", "test")
            .await;
        assert!(result.is_ok());
    }

    #[tokio::test]
    #[ignore] // Requires Redis running
    async fn test_rate_limiter_with_redis() {
        let cache = RedisCache::new("redis://localhost:6379", true)
            .await
            .unwrap();
        let limiter = DomainRateLimiter::new(Arc::new(cache), 60);

        // Multiple domains should have independent limits
        let _ = limiter
            .wait_for_permit("https://domain1.com/page", "test")
            .await;
        let _ = limiter
            .wait_for_permit("https://domain2.com/page", "test")
            .await;

        // Both should succeed without blocking
        assert!(limiter.check_available("https://domain1.com/page"));
        assert!(limiter.check_available("https://domain2.com/page"));
    }
}
