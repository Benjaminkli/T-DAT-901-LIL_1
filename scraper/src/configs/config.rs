use std::{cmp, env};

use tracing::{Level, error, warn};

#[derive(Debug)]
pub struct Config {
    pub log_level: Level,
    pub kafka_brokers: String,
    pub kafka_topic: String,
    pub kafka_market_data_topic: String,
    pub schema_path: String,
    pub market_data_schema_path: String,
    pub scrape_interval_seconds: u64,
    pub max_parallel_requests: usize,
    pub max_tabs: usize,
    pub use_schema_registry: bool,
    pub schema_registry_url: String,
    pub prometheus_enabled: bool,
    pub prometheus_port: u16,
    pub kafka_retry_max_attempts: u32,
    pub kafka_retry_initial_delay_ms: u64,
    pub channel_buffer_size: usize,
    pub rate_limit_requests_per_minute: u64,
    pub redis_enabled: bool,
    pub redis_url: String,
    pub redis_cache_ttl_seconds: u64,
    // Kafka producer batching configuration
    pub kafka_batch_size: u32,
    pub kafka_linger_ms: u32,
    pub kafka_compression_type: String,

    // Binance WebSocket configuration
    pub binance_ws_enabled: bool,
    pub binance_ws_url: String,

    // Deduplication configuration
    pub dedup_enabled: bool,
}

impl Config {
    pub fn from_env() -> Self {
        let log_level = Self::get_parsed_env_var("LOG_LEVEL", Level::INFO);
        let kafka_brokers = Self::get_env_var("KAFKA_BROKERS", "localhost:9092");
        let kafka_topic = Self::get_env_var("KAFKA_TOPIC", "article");
        let kafka_market_data_topic = Self::get_env_var("KAFKA_MARKET_DATA_TOPIC", "market-data");
        let schema_path = Self::get_env_var("SCHEMA_PATH", "../schemas/article.avsc");
        let market_data_schema_path =
            Self::get_env_var("MARKET_DATA_SCHEMA_PATH", "../schemas/market_data.avsc");
        let scrape_interval_seconds = Self::get_parsed_env_var("SCRAPE_INTERVAL_SECONDS", 5);

        let max_calculated_parallel_requests = num_cpus::get().saturating_sub(1);
        let max_parallel_requests = Self::get_parsed_env_var(
            "MAX_PARALLEL_REQUESTS",
            cmp::min(4, cmp::max(1, max_calculated_parallel_requests)),
        );
        warn!(
            "Max parallel requests set to {}, calculated max is {}",
            max_parallel_requests, max_calculated_parallel_requests
        );

        let max_tabs = Self::get_parsed_env_var("MAX_TABS", 5);

        let use_schema_registry = Self::get_parsed_env_var("USE_SCHEMA_REGISTRY", false);
        let schema_registry_url = Self::get_env_var("SCHEMA_REGISTRY_URL", "http://localhost:8082");

        let prometheus_enabled = Self::get_parsed_env_var("PROMETHEUS_ENABLED", true);
        let prometheus_port = Self::get_parsed_env_var("PROMETHEUS_PORT", 9090);

        let kafka_retry_max_attempts = Self::get_parsed_env_var("KAFKA_RETRY_MAX_ATTEMPTS", 5);
        let kafka_retry_initial_delay_ms =
            Self::get_parsed_env_var("KAFKA_RETRY_INITIAL_DELAY_MS", 100);
        let channel_buffer_size = Self::get_parsed_env_var("CHANNEL_BUFFER_SIZE", 150); // Reduced from 500 to limit memory usage
        let rate_limit_requests_per_minute =
            Self::get_parsed_env_var("RATE_LIMIT_REQUESTS_PER_MINUTE", 60);

        // Redis configuration
        let redis_enabled = Self::get_parsed_env_var("REDIS_ENABLED", true);
        let redis_url = Self::get_env_var("REDIS_URL", "redis://redis:6379");
        let redis_cache_ttl_seconds = Self::get_parsed_env_var("REDIS_CACHE_TTL_SECONDS", 180); // 3 minutes

        // Kafka batching configuration - optimized for better throughput
        let kafka_batch_size = Self::get_parsed_env_var("KAFKA_BATCH_SIZE", 65536); // Increased to 64KB from 16KB
        let kafka_linger_ms = Self::get_parsed_env_var("KAFKA_LINGER_MS", 200); // Increased to 200ms from 100ms
        let kafka_compression_type = Self::get_env_var("KAFKA_COMPRESSION_TYPE", "lz4"); // LZ4 compression

        // Binance WebSocket configuration
        let binance_ws_enabled = Self::get_parsed_env_var("BINANCE_WS_ENABLED", true);
        let binance_ws_url = Self::get_env_var("BINANCE_WS_URL", "wss://stream.binance.com:9443");

        let dedup_enabled = Self::get_parsed_env_var("DEDUP_ENABLED", false);

        Self {
            log_level,
            kafka_brokers,
            kafka_topic,
            kafka_market_data_topic,
            schema_path,
            market_data_schema_path,
            scrape_interval_seconds,
            max_parallel_requests,
            max_tabs,
            use_schema_registry,
            schema_registry_url,
            prometheus_enabled,
            prometheus_port,
            kafka_retry_max_attempts,
            kafka_retry_initial_delay_ms,
            channel_buffer_size,
            rate_limit_requests_per_minute,
            redis_enabled,
            redis_url,
            redis_cache_ttl_seconds,
            kafka_batch_size,
            kafka_linger_ms,
            kafka_compression_type,
            binance_ws_enabled,
            binance_ws_url,
            dedup_enabled,
        }
    }

    fn get_env_var(key: &str, default: &str) -> String {
        match env::var(key) {
            Ok(val) => {
                warn!("Environment variable '{}' set to '{}'", key, val);
                val
            }
            Err(_) => {
                error!(
                    "Environment variable '{}' not set, using default '{}'",
                    key, default
                );
                default.to_string()
            }
        }
    }

    fn get_parsed_env_var<T>(key: &str, default: T) -> T
    where
        T: std::str::FromStr + std::fmt::Debug,
    {
        match env::var(key) {
            Ok(val) => match val.parse::<T>() {
                Ok(parsed) => {
                    warn!("Environment variable '{}' set to '{:?}'", key, parsed);
                    parsed
                }
                Err(_) => {
                    error!(
                        "Failed to parse environment variable '{}', using default '{:?}'",
                        key, default
                    );
                    default
                }
            },
            Err(_) => {
                warn!(
                    "Environment variable '{}' not set, using default '{:?}'",
                    key, default
                );
                default
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn clear_env(keys: &[&str]) {
        for key in keys {
            unsafe { env::remove_var(key) }
        }
    }

    #[test]
    #[serial_test::serial]
    fn test_from_env_defaults() {
        let keys = [
            "LOG_LEVEL",
            "KAFKA_BROKERS",
            "KAFKA_TOPIC",
            "SCHEMA_PATH",
            "SCRAPE_INTERVAL_SECONDS",
            "MAX_PARALLEL_REQUESTS",
            "MAX_TABS",
        ];
        clear_env(&keys);

        let config = Config::from_env();
        assert_eq!(config.log_level, Level::INFO);
        assert_eq!(config.kafka_brokers, "localhost:9092");
        assert_eq!(config.kafka_topic, "article");
        assert_eq!(config.schema_path, "../schemas/article.avsc");
        assert_eq!(config.scrape_interval_seconds, 5);
        assert_eq!(config.max_tabs, 5);
    }

    #[test]
    #[serial_test::serial]
    fn test_from_env_custom() {
        unsafe {
            env::set_var("LOG_LEVEL", "Warn");
        }
        unsafe {
            env::set_var("KAFKA_BROKERS", "kafka1:9092,kafka2:9092");
        }
        unsafe {
            env::set_var("KAFKA_TOPIC", "custom_topic");
        }
        unsafe {
            env::set_var("SCHEMA_PATH", "/tmp/schema.avsc");
        }
        unsafe {
            env::set_var("SCRAPE_INTERVAL_SECONDS", "42");
        }
        unsafe {
            env::set_var("MAX_PARALLEL_REQUESTS", "8");
        }
        unsafe {
            env::set_var("MAX_TABS", "10");
        }

        let config = Config::from_env();
        assert_eq!(config.log_level, Level::WARN);
        assert_eq!(config.kafka_brokers, "kafka1:9092,kafka2:9092");
        assert_eq!(config.kafka_topic, "custom_topic");
        assert_eq!(config.schema_path, "/tmp/schema.avsc");
        assert_eq!(config.scrape_interval_seconds, 42);
        assert_eq!(config.max_parallel_requests, 8);
        assert_eq!(config.max_tabs, 10);

        let keys = [
            "LOG_LEVEL",
            "KAFKA_BROKERS",
            "KAFKA_TOPIC",
            "SCHEMA_PATH",
            "SCRAPE_INTERVAL_SECONDS",
            "MAX_PARALLEL_REQUESTS",
            "MAX_TABS",
        ];
        clear_env(&keys);
    }

    #[test]
    #[serial_test::serial]
    fn test_invalid_scrape_interval() {
        unsafe {
            env::set_var("SCRAPE_INTERVAL_SECONDS", "not_a_number");
        }
        let config = Config::from_env();
        assert_eq!(config.scrape_interval_seconds, 5);
        unsafe {
            env::remove_var("SCRAPE_INTERVAL_SECONDS");
        }
    }
}
