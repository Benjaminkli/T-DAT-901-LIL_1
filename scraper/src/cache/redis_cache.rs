use bb8_redis::{RedisConnectionManager, bb8::Pool};
use redis::{AsyncCommands, Value};
use serde::{Deserialize, Serialize};
use std::time::Duration;

pub type RedisPool = Pool<RedisConnectionManager>;

#[derive(Clone)]
pub struct RedisCache {
    pool: RedisPool,
    enabled: bool,
}

impl RedisCache {
    /// Create a new Redis cache instance
    pub async fn new(
        redis_url: &str,
        enabled: bool,
    ) -> Result<Self, Box<dyn std::error::Error + Send + Sync>> {
        if !enabled {
            tracing::info!("Redis cache is disabled");
            return Ok(Self {
                pool: Self::create_dummy_pool().await?,
                enabled: false,
            });
        }

        tracing::info!("Connecting to Redis at {}", redis_url);
        let manager = RedisConnectionManager::new(redis_url)?;
        let pool = Pool::builder()
            .max_size(20)
            .min_idle(Some(5))
            .connection_timeout(Duration::from_secs(2))
            .idle_timeout(Some(Duration::from_secs(300)))
            .build(manager)
            .await?;

        tracing::info!("✅ Redis cache connected successfully");
        Ok(Self {
            pool,
            enabled: true,
        })
    }

    async fn create_dummy_pool() -> Result<RedisPool, Box<dyn std::error::Error + Send + Sync>> {
        // Create a dummy pool for when Redis is disabled
        let manager = RedisConnectionManager::new("redis://localhost:6379")?;
        let pool = Pool::builder().max_size(1).build(manager).await?;
        Ok(pool)
    }

    /// Get a value from cache
    pub async fn get<T: for<'de> Deserialize<'de>>(
        &self,
        key: &str,
    ) -> Result<Option<T>, Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(None);
        }

        let mut conn = self.pool.get().await?;
        let value: Option<String> = conn.get(key).await?;

        match value {
            Some(v) => {
                let deserialized = serde_json::from_str(&v)?;
                Ok(Some(deserialized))
            }
            None => Ok(None),
        }
    }

    /// Get a string value from cache (optimized for simple strings)
    pub async fn get_string(
        &self,
        key: &str,
    ) -> Result<Option<String>, Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(None);
        }

        let mut conn = self.pool.get().await?;
        let value: Option<String> = conn.get(key).await?;
        Ok(value)
    }

    /// Set a value in cache with TTL
    pub async fn set<T: Serialize>(
        &self,
        key: &str,
        value: &T,
        ttl_seconds: u64,
    ) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(());
        }

        let mut conn = self.pool.get().await?;
        let serialized = serde_json::to_string(value)?;
        let _: () = conn.set_ex(key, serialized, ttl_seconds).await?;
        Ok(())
    }

    /// Set a string value in cache with TTL (optimized for simple strings)
    pub async fn set_string(
        &self,
        key: &str,
        value: &str,
        ttl_seconds: u64,
    ) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(());
        }

        let mut conn = self.pool.get().await?;
        let _: () = conn.set_ex(key, value, ttl_seconds).await?;
        Ok(())
    }

    /// Check if key exists
    pub async fn exists(
        &self,
        key: &str,
    ) -> Result<bool, Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(false);
        }

        let mut conn = self.pool.get().await?;
        let exists: bool = conn.exists(key).await?;
        Ok(exists)
    }

    /// Delete a key
    pub async fn delete(&self, key: &str) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(());
        }

        let mut conn = self.pool.get().await?;
        let _: () = conn.del(key).await?;
        Ok(())
    }

    /// Increment counter (for rate limiting)
    pub async fn incr(&self, key: &str) -> Result<i64, Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(0);
        }

        let mut conn = self.pool.get().await?;
        let count: i64 = conn.incr(key, 1).await?;
        Ok(count)
    }

    /// Set expiration on a key
    pub async fn expire(
        &self,
        key: &str,
        ttl_seconds: u64,
    ) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(());
        }

        let mut conn = self.pool.get().await?;
        let _: () = conn.expire(key, ttl_seconds as i64).await?;
        Ok(())
    }

    /// Execute a Lua script atomically
    ///
    /// # Parameters
    /// * `script` - The Lua script to execute
    /// * `keys` - Array of Redis keys used in the script
    /// * `args` - Array of arguments passed to the script
    ///
    /// # Returns
    /// * `Ok(String)` - The result from the script as a string
    /// * `Err` - If script execution fails
    pub async fn eval_script(
        &self,
        script: &str,
        keys: &[&str],
        args: &[&str],
    ) -> Result<Vec<Value>, String> {
        if !self.enabled {
            return Err("Redis cache is disabled".to_string());
        }

        let mut conn = self.pool.get().await.map_err(|e| e.to_string())?;

        // Build EVAL command manually: EVAL script numkeys key [key ...] arg [arg ...]
        let mut cmd = redis::cmd("EVAL");
        cmd.arg(script).arg(keys.len());

        // Add keys
        for key in keys {
            cmd.arg(*key);
        }

        // Add args
        for arg in args {
            cmd.arg(*arg);
        }

        let result: Vec<Value> = cmd
            .query_async(&mut *conn)
            .await
            .map_err(|e| e.to_string())?;
        Ok(result)
    }

    /// Check if cache is enabled
    pub fn is_enabled(&self) -> bool {
        self.enabled
    }

    /// Get cache statistics
    pub async fn get_stats(&self) -> Result<CacheStats, Box<dyn std::error::Error + Send + Sync>> {
        if !self.enabled {
            return Ok(CacheStats::default());
        }

        let mut conn = self.pool.get().await?;
        let info: String = redis::cmd("INFO").query_async(&mut *conn).await?;

        // Parse basic stats from INFO
        let mut stats = CacheStats::default();
        for line in info.lines() {
            if line.starts_with("used_memory:") {
                if let Some(val) = line.split(':').nth(1) {
                    stats.memory_used = val.trim().parse().unwrap_or(0);
                }
            } else if line.starts_with("keyspace_hits:") {
                if let Some(val) = line.split(':').nth(1) {
                    stats.hits = val.trim().parse().unwrap_or(0);
                }
            } else if line.starts_with("keyspace_misses:") {
                if let Some(val) = line.split(':').nth(1) {
                    stats.misses = val.trim().parse().unwrap_or(0);
                }
            } else if line.starts_with("connected_clients:") {
                if let Some(val) = line.split(':').nth(1) {
                    stats.connected_clients = val.trim().parse().unwrap_or(0);
                }
            }
        }

        Ok(stats)
    }
}

#[derive(Debug, Default, Clone, Serialize, Deserialize)]
pub struct CacheStats {
    pub memory_used: u64,
    pub hits: u64,
    pub misses: u64,
    pub connected_clients: u32,
}

impl CacheStats {
    pub fn hit_rate(&self) -> f64 {
        let total = self.hits + self.misses;
        if total == 0 {
            0.0
        } else {
            self.hits as f64 / total as f64
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    #[ignore] // Requires Redis running
    async fn test_redis_cache_basic() {
        let cache = RedisCache::new("redis://localhost:6379", true)
            .await
            .unwrap();

        // Test set/get
        cache
            .set_string("test_key", "test_value", 60)
            .await
            .unwrap();
        let value = cache.get_string("test_key").await.unwrap();
        assert_eq!(value, Some("test_value".to_string()));

        // Test exists
        let exists = cache.exists("test_key").await.unwrap();
        assert!(exists);

        // Test delete
        cache.delete("test_key").await.unwrap();
        let exists = cache.exists("test_key").await.unwrap();
        assert!(!exists);
    }

    #[tokio::test]
    #[ignore] // Requires Redis running
    async fn test_redis_cache_serialization() {
        #[derive(Debug, Serialize, Deserialize, PartialEq)]
        struct TestData {
            name: String,
            value: i32,
        }

        let cache = RedisCache::new("redis://localhost:6379", true)
            .await
            .unwrap();
        let data = TestData {
            name: "test".to_string(),
            value: 42,
        };

        cache.set("test_struct", &data, 60).await.unwrap();
        let retrieved: Option<TestData> = cache.get("test_struct").await.unwrap();
        assert_eq!(retrieved, Some(data));
    }
}
