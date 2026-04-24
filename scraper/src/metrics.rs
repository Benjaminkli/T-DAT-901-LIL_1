use lazy_static::lazy_static;
use prometheus::{
    Encoder, HistogramVec, IntCounterVec, IntGaugeVec, TextEncoder, register_histogram_vec,
    register_int_counter_vec, register_int_gauge_vec,
};
use std::net::SocketAddr;
use tracing::{error, info};
use warp::Filter;

lazy_static! {
    // Counter: Total articles scraped per source
    pub static ref ARTICLES_SCRAPED_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_articles_scraped_total",
        "Total number of articles scraped by source",
        &["source"]
    )
    .unwrap();

    // Counter: New articles (not in cache) per source
    pub static ref ARTICLES_NEW_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_articles_new_total",
        "Total number of new articles (not in cache) by source",
        &["source"]
    )
    .unwrap();

    // Counter: Scraper success/errors
    pub static ref SCRAPER_SUCCESS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_success_total",
        "Total number of successful scraping operations by source",
        &["source"]
    )
    .unwrap();

    pub static ref SCRAPER_ERRORS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_errors_total",
        "Total number of scraping errors by source",
        &["source"]
    )
    .unwrap();

    // Histogram: Time to fetch links (in seconds)
    pub static ref FETCH_DURATION_SECONDS: HistogramVec = register_histogram_vec!(
        "scraper_fetch_duration_seconds",
        "Time spent fetching article links by source",
        &["source"],
        vec![0.1, 0.5, 1.0, 2.0, 5.0, 10.0, 30.0, 60.0]
    )
    .unwrap();

    // Histogram: Time to parse articles (in seconds)
    pub static ref PARSE_DURATION_SECONDS: HistogramVec = register_histogram_vec!(
        "scraper_parse_duration_seconds",
        "Time spent parsing articles by source",
        &["source"],
        vec![0.01, 0.05, 0.1, 0.5, 1.0, 2.0, 5.0, 10.0]
    )
    .unwrap();

    // Histogram: Total scraper cycle duration (fetch + parse)
    pub static ref SCRAPER_CYCLE_DURATION_SECONDS: HistogramVec = register_histogram_vec!(
        "scraper_cycle_duration_seconds",
        "Total time for one scraping cycle (fetch + parse) by source",
        &["source"],
        vec![0.5, 1.0, 2.0, 5.0, 10.0, 30.0, 60.0, 120.0]
    )
    .unwrap();

    // Gauge: Current number of articles in processing
    pub static ref ARTICLES_IN_PROCESSING: IntGaugeVec = register_int_gauge_vec!(
        "scraper_articles_in_processing",
        "Current number of articles being processed by source",
        &["source"]
    )
    .unwrap();

    // Counter: Cache hits/misses (deduplication tracking)
    pub static ref CACHE_HITS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_cache_hits_total",
        "Total number of cache hits (articles already in DB) by source",
        &["source"]
    )
    .unwrap();

    pub static ref CACHE_MISSES_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_cache_misses_total",
        "Total number of cache misses (new articles) by source",
        &["source"]
    )
    .unwrap();

    // Counter: Kafka messages published
    pub static ref KAFKA_MESSAGES_SENT_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_kafka_messages_sent_total",
        "Total number of messages sent to Kafka by source",
        &["source"]
    )
    .unwrap();

    pub static ref KAFKA_ERRORS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_kafka_errors_total",
        "Total number of Kafka send errors by source",
        &["source"]
    )
    .unwrap();

    // Gauge: Active scrapers
    pub static ref ACTIVE_SCRAPERS: IntGaugeVec = register_int_gauge_vec!(
        "scraper_active_scrapers",
        "Number of active scrapers by source (0 or 1)",
        &["source"]
    )
    .unwrap();

    // Gauge: Channel saturation (articles waiting in queue)
    pub static ref CHANNEL_QUEUE_SIZE: IntGaugeVec = register_int_gauge_vec!(
        "scraper_channel_queue_size",
        "Number of articles waiting in the channel queue",
        &["type"]
    )
    .unwrap();

    // Counter: Kafka retry attempts
    pub static ref KAFKA_RETRY_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_kafka_retry_total",
        "Total number of Kafka send retry attempts by source",
        &["source"]
    )
    .unwrap();

    // Histogram: Kafka message size
    pub static ref KAFKA_MESSAGE_SIZE_BYTES: HistogramVec = register_histogram_vec!(
        "scraper_kafka_message_size_bytes",
        "Size of Kafka messages in bytes by source",
        &["source"],
        vec![100.0, 500.0, 1000.0, 5000.0, 10000.0, 50000.0, 100000.0, 500000.0]
    )
    .unwrap();

    // Histogram: Kafka send latency
    pub static ref KAFKA_SEND_DURATION_SECONDS: HistogramVec = register_histogram_vec!(
        "scraper_kafka_send_duration_seconds",
        "Time spent sending messages to Kafka by source",
        &["source"],
        vec![0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0]
    )
    .unwrap();

    // Gauge: System health status (0 = unhealthy, 1 = healthy)
    pub static ref HEALTH_STATUS: IntGaugeVec = register_int_gauge_vec!(
        "scraper_health_status",
        "Health status of the scraper system components (0=unhealthy, 1=healthy)",
        &["component"]
    )
    .unwrap();

    // Counter: Rate limiter hits
    pub static ref RATE_LIMIT_HITS: IntCounterVec = register_int_counter_vec!(
        "scraper_rate_limit_hits",
        "Number of times rate limiting was triggered by source",
        &["source"]
    )
    .unwrap();

    // Counter: HTTP cache hits/misses (Redis)
    pub static ref HTTP_CACHE_HITS: IntCounterVec = register_int_counter_vec!(
        "scraper_http_cache_hits_total",
        "Total number of HTTP cache hits (Redis)",
        &["type"]
    )
    .unwrap();

    pub static ref HTTP_CACHE_MISSES: IntCounterVec = register_int_counter_vec!(
        "scraper_http_cache_misses_total",
        "Total number of HTTP cache misses (Redis)",
        &["type"]
    )
    .unwrap();

    // Gauge: Redis connection status
    pub static ref REDIS_CONNECTION_STATUS: IntGaugeVec = register_int_gauge_vec!(
        "scraper_redis_connection_status",
        "Redis connection status (0=disconnected, 1=connected)",
        &["instance"]
    )
    .unwrap();

    // Binance WebSocket metrics
    pub static ref BINANCE_CONNECTION_STATUS: IntGaugeVec = register_int_gauge_vec!(
        "scraper_binance_connection_status",
        "Binance WebSocket connection status (0=disconnected, 1=connected)",
        &["instance"]
    )
    .unwrap();

    pub static ref BINANCE_RECONNECTIONS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_binance_reconnections_total",
        "Total Binance WebSocket reconnection attempts",
        &["instance"]
    )
    .unwrap();

    pub static ref BINANCE_ERRORS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_binance_errors_total",
        "Total Binance WebSocket errors",
        &["instance"]
    )
    .unwrap();

    pub static ref MARKET_DATA_STORED_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_market_data_sent_total",
        "Total market data records sent to Kafka",
        &["symbol"]
    )
    .unwrap();

    pub static ref MARKET_DATA_ERRORS_TOTAL: IntCounterVec = register_int_counter_vec!(
        "scraper_market_data_errors_total",
        "Total errors sending market data to Kafka",
        &["symbol"]
    )
    .unwrap();
}

/// Start Prometheus metrics HTTP server
pub async fn start_metrics_server(port: u16) {
    let addr: SocketAddr = ([0, 0, 0, 0], port).into();

    let metrics_route = warp::path("metrics").map(|| {
        let encoder = TextEncoder::new();
        let metric_families = prometheus::gather();
        let mut buffer = vec![];

        match encoder.encode(&metric_families, &mut buffer) {
            Ok(_) => {
                info!("Metrics exported successfully");
                let response = warp::reply::with_status(buffer, warp::http::StatusCode::OK);
                warp::reply::with_header(
                    response,
                    "Content-Type",
                    "text/plain; version=0.0.4; charset=utf-8",
                )
            }
            Err(e) => {
                error!("Failed to encode metrics: {}", e);
                let response = warp::reply::with_status(
                    format!("Failed to encode metrics: {}", e).into_bytes(),
                    warp::http::StatusCode::INTERNAL_SERVER_ERROR,
                );
                warp::reply::with_header(response, "Content-Type", "text/plain; charset=utf-8")
            }
        }
    });

    // Health check endpoint
    let health_route = warp::path("health").map(|| {
        let kafka_healthy = HEALTH_STATUS.with_label_values(&["kafka"]).get() == 1;
        let binance_connected = BINANCE_CONNECTION_STATUS.with_label_values(&["main"]).get() == 1;

        let all_healthy = kafka_healthy && binance_connected;

        let status = if all_healthy {
            warp::http::StatusCode::OK
        } else {
            warp::http::StatusCode::SERVICE_UNAVAILABLE
        };

        let response = serde_json::json!({
            "status": if all_healthy { "healthy" } else { "degraded" },
            "components": {
                "kafka": if kafka_healthy { "healthy" } else { "unhealthy" },
                "binance_websocket": if binance_connected { "connected" } else { "disconnected" }
            }
        });

        warp::reply::with_status(warp::reply::json(&response), status)
    });

    // Readiness check endpoint
    let ready_route = warp::path("ready").map(|| {
        // Check if the service is ready to accept requests
        // Simplified: assume ready if service is running
        let ready = true;

        let status = if ready {
            warp::http::StatusCode::OK
        } else {
            warp::http::StatusCode::SERVICE_UNAVAILABLE
        };

        let response = serde_json::json!({
            "status": if ready { "ready" } else { "not ready" }
        });

        warp::reply::with_status(warp::reply::json(&response), status)
    });

    let routes = metrics_route.or(health_route).or(ready_route);

    info!(
        "🔥 Prometheus metrics server starting on http://0.0.0.0:{}/metrics",
        port
    );
    info!(
        "🏥 Health endpoint available at http://0.0.0.0:{}/health",
        port
    );
    info!(
        "✅ Readiness endpoint available at http://0.0.0.0:{}/ready",
        port
    );

    warp::serve(routes).run(addr).await;
}

/// Helper function to record fetch duration
pub fn record_fetch_duration(source: &str, duration_secs: f64) {
    FETCH_DURATION_SECONDS
        .with_label_values(&[source])
        .observe(duration_secs);
}

/// Helper function to record parse duration
pub fn record_parse_duration(source: &str, duration_secs: f64) {
    PARSE_DURATION_SECONDS
        .with_label_values(&[source])
        .observe(duration_secs);
}

/// Helper function to record full scraper cycle duration
pub fn record_scraper_cycle(source: &str, duration_secs: f64) {
    SCRAPER_CYCLE_DURATION_SECONDS
        .with_label_values(&[source])
        .observe(duration_secs);
}

/// Helper function to increment articles scraped
pub fn increment_articles_scraped(source: &str, count: u64) {
    ARTICLES_SCRAPED_TOTAL
        .with_label_values(&[source])
        .inc_by(count);
}

/// Helper function to increment new articles
pub fn increment_articles_new(source: &str, count: u64) {
    ARTICLES_NEW_TOTAL
        .with_label_values(&[source])
        .inc_by(count);
}

/// Helper function to increment scraper success
pub fn increment_scraper_success(source: &str) {
    SCRAPER_SUCCESS_TOTAL.with_label_values(&[source]).inc();
}

/// Helper function to increment scraper errors
pub fn increment_scraper_errors(source: &str) {
    SCRAPER_ERRORS_TOTAL.with_label_values(&[source]).inc();
}

/// Helper function to set active scraper status
pub fn set_scraper_active(source: &str, active: bool) {
    ACTIVE_SCRAPERS
        .with_label_values(&[source])
        .set(if active { 1 } else { 0 });
}

/// Helper function to increment cache hits
pub fn increment_cache_hits(source: &str, count: u64) {
    CACHE_HITS_TOTAL.with_label_values(&[source]).inc_by(count);
}

/// Helper function to increment cache misses
pub fn increment_cache_misses(source: &str, count: u64) {
    CACHE_MISSES_TOTAL
        .with_label_values(&[source])
        .inc_by(count);
}

/// Helper function to increment Kafka messages sent
pub fn increment_kafka_sent(source: &str) {
    KAFKA_MESSAGES_SENT_TOTAL.with_label_values(&[source]).inc();
}

/// Helper function to increment Kafka errors
pub fn increment_kafka_errors(source: &str) {
    KAFKA_ERRORS_TOTAL.with_label_values(&[source]).inc();
}

/// Helper function to set channel queue size
pub fn set_channel_queue_size(size: usize) {
    CHANNEL_QUEUE_SIZE
        .with_label_values(&["articles"])
        .set(size as i64);
}

/// Helper function to increment Kafka retry attempts
pub fn increment_kafka_retry(source: &str) {
    KAFKA_RETRY_TOTAL.with_label_values(&[source]).inc();
}

/// Helper function to record Kafka message size
pub fn record_kafka_message_size(source: &str, size_bytes: usize) {
    KAFKA_MESSAGE_SIZE_BYTES
        .with_label_values(&[source])
        .observe(size_bytes as f64);
}

/// Helper function to record Kafka send duration
pub fn record_kafka_send_duration(source: &str, duration_secs: f64) {
    KAFKA_SEND_DURATION_SECONDS
        .with_label_values(&[source])
        .observe(duration_secs);
}

/// Helper function to set health status
pub fn set_health_status(component: &str, healthy: bool) {
    HEALTH_STATUS
        .with_label_values(&[component])
        .set(if healthy { 1 } else { 0 });
}

/// Helper function to increment rate limit hits
pub fn increment_rate_limit_hits(source: &str) {
    RATE_LIMIT_HITS.with_label_values(&[source]).inc();
}

/// Helper function to set Binance connection status
pub fn set_binance_connection_status(connected: bool) {
    BINANCE_CONNECTION_STATUS
        .with_label_values(&["main"])
        .set(if connected { 1 } else { 0 });
}

/// Helper function to increment Binance reconnections
pub fn increment_binance_reconnections() {
    BINANCE_RECONNECTIONS_TOTAL.with_label_values(&["main"]).inc();
}

/// Helper function to increment Binance errors
pub fn increment_binance_errors() {
    BINANCE_ERRORS_TOTAL.with_label_values(&["main"]).inc();
}

/// Helper function to increment market data stored
pub fn increment_market_data_stored(symbol: &str) {
    MARKET_DATA_STORED_TOTAL.with_label_values(&[symbol]).inc();
}

/// Helper function to increment market data errors
pub fn increment_market_data_errors(symbol: &str) {
    MARKET_DATA_ERRORS_TOTAL.with_label_values(&[symbol]).inc();
}
