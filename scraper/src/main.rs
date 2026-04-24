use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::mpsc;

use cryptoviz::{
    cache::{UrlDeduplicator, redis_cache::RedisCache},
    clients::ScraperClient,
    configs::{CONFIG, config::Config},
    kafka::KafkaProducer,
    metrics,
    models::Article,
    scrapers::{
        BitcoinMagazineScraper, CoinDeskScraper, CoinTelegraphScraper, CryptoSlateScraper,
        DecryptScraper, NewsBTCScraper, Scraper, TheBlockScraper,
    },
    services::binance_ws::BinanceWebSocketService,
    utils::DomainRateLimiter,
};
use tracing::{error, info, warn};

#[tokio::main]
async fn main() {
    init_logger();

    // Initialize Redis cache for rate limiting
    let redis_cache_for_rate_limiter =
        match RedisCache::new(&CONFIG.redis_url, CONFIG.redis_enabled).await {
            Ok(cache) => {
                info!("✅ Redis cache initialized");
                Arc::new(cache)
            }
            Err(e) => {
                error!("❌ Failed to initialize Redis cache: {}", e);
                std::process::exit(1);
            }
        };

    // Initialize Kafka producer for articles
    let kafka = init_kafka();

    // Start Prometheus metrics server if enabled
    if CONFIG.prometheus_enabled {
        let prometheus_port = CONFIG.prometheus_port;
        tokio::spawn(async move {
            metrics::start_metrics_server(prometheus_port).await;
        });
        info!(
            "📊 Prometheus metrics enabled on port {}",
            CONFIG.prometheus_port
        );
    } else {
        warn!("📊 Prometheus metrics disabled");
    }

    // Start Binance WebSocket service if enabled
    if CONFIG.binance_ws_enabled {
        let ws_url = CONFIG.binance_ws_url.clone();

        // Initialize Kafka producer for market data
        let kafka_market_data = init_kafka_market_data();

        info!("🔍 Binance WebSocket config - URL: {}", ws_url);

        tokio::spawn(async move {
            info!("🔍 Binance WebSocket task spawned, creating service instance");
            let service = BinanceWebSocketService::new(ws_url, Arc::new(kafka_market_data));
            info!("🔍 Service instance created, starting run loop");
            service.run().await;
        });

        info!("🚀 Binance WebSocket service started");
    } else {
        warn!("⚠️  Binance WebSocket service disabled");
    }

    let scrapers: [Arc<dyn Scraper + Send + Sync>; 7] = [
        Arc::new(CoinTelegraphScraper),
        Arc::new(BitcoinMagazineScraper),
        Arc::new(CoinDeskScraper),
        Arc::new(DecryptScraper),
        Arc::new(NewsBTCScraper),
        Arc::new(CryptoSlateScraper),
        Arc::new(TheBlockScraper),
    ];

    let rate_limiter = Arc::new(DomainRateLimiter::new(
        redis_cache_for_rate_limiter.clone(),
        CONFIG.rate_limit_requests_per_minute,
    ));

    ScraperClient::init_cache(
        redis_cache_for_rate_limiter.clone(),
        CONFIG.redis_cache_ttl_seconds,
    );
    info!(
        "✅ HTTP cache initialized with TTL: {}s",
        CONFIG.redis_cache_ttl_seconds
    );

    let url_deduplicator = Arc::new(UrlDeduplicator::new(
        redis_cache_for_rate_limiter.clone(),
        86400,
    ));
    info!("✅ URL deduplication initialized with 24-hour TTL");

    let (tx_article, mut rx_article) = mpsc::channel::<Article>(CONFIG.channel_buffer_size);

    let tx_monitor = tx_article.clone();
    tokio::spawn(async move {
        let mut interval = tokio::time::interval(Duration::from_secs(5));
        loop {
            interval.tick().await;
            let capacity = tx_monitor.capacity();
            let used = CONFIG.channel_buffer_size.saturating_sub(capacity);
            metrics::set_channel_queue_size(used);
        }
    });

    for scraper in scrapers.iter() {
        let scraper = scraper.clone();
        let tx_article = tx_article.clone();
        let source = scraper.source().to_string();
        let rate_limiter = rate_limiter.clone();
        let url_dedup = url_deduplicator.clone();

        tokio::spawn(async move {
            metrics::set_scraper_active(&source, true);

            let mut interval =
                tokio::time::interval(Duration::from_secs(CONFIG.scrape_interval_seconds));
            interval.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);

            loop {
                interval.tick().await;
                let cycle_start = Instant::now();

                let source_url = scraper.source().get_url();
                if let Err(_) = rate_limiter.wait_for_permit(source_url, &source).await {
                    warn!("Rate limiter error for {}", source);
                }

                let fetch_start = Instant::now();
                let datas = scraper
                    .fetcher_with_dedup(20, CONFIG.dedup_enabled.then_some(&url_dedup))
                    .await;
                let datas_length = datas.len();
                let fetch_duration = fetch_start.elapsed();
                metrics::record_fetch_duration(&source, fetch_duration.as_secs_f64());

                let parse_start = Instant::now();
                let articles = scraper.parser(datas);
                let parse_duration = parse_start.elapsed();
                metrics::record_parse_duration(&source, parse_duration.as_secs_f64());

                metrics::increment_articles_scraped(&source, articles.len() as u64);
                metrics::increment_articles_new(&source, articles.len() as u64);

                let cycle_duration = cycle_start.elapsed();
                metrics::record_scraper_cycle(&source, cycle_duration.as_secs_f64());
                metrics::increment_scraper_success(&source);

                warn!(
                    "{} fetched and parsed {}/{} articles in {:.2?} (fetch: {:.2?}, parse: {:.2?})",
                    source,
                    articles.len(),
                    datas_length,
                    cycle_duration,
                    fetch_duration,
                    parse_duration
                );

                for article in articles {
                    if let Err(e) = tx_article.send(article).await {
                        error!("Failed to send article: {}", e);
                        metrics::increment_scraper_errors(&source);
                    }
                }
            }
        });
    }

    while let Some(article) = rx_article.recv().await {
        let source = article.source.to_string();

        if let Err(e) = kafka.send_article(&article).await {
            error!("Error while sending to Kafka: {}", e);
            metrics::increment_kafka_errors(&source);
        } else {
            metrics::increment_kafka_sent(&source);
        }
    }
}

fn init_kafka() -> KafkaProducer {
    match KafkaProducer::new(
        &CONFIG.kafka_brokers,
        &CONFIG.kafka_topic,
        &CONFIG.schema_path,
        CONFIG.use_schema_registry,
        &CONFIG.schema_registry_url,
        CONFIG.kafka_retry_max_attempts,
        CONFIG.kafka_retry_initial_delay_ms,
        CONFIG.kafka_batch_size,
        CONFIG.kafka_linger_ms,
        &CONFIG.kafka_compression_type,
    ) {
        Ok(producer) => {
            // Set initial Kafka health status to healthy
            metrics::set_health_status("kafka", true);
            producer
        }
        Err(e) => {
            error!("Failed to create Kafka producer: {}", e);
            metrics::set_health_status("kafka", false);
            std::process::exit(1);
        }
    }
}

fn init_kafka_market_data() -> KafkaProducer {
    match KafkaProducer::new(
        &CONFIG.kafka_brokers,
        &CONFIG.kafka_market_data_topic,
        &CONFIG.market_data_schema_path,
        CONFIG.use_schema_registry,
        &CONFIG.schema_registry_url,
        CONFIG.kafka_retry_max_attempts,
        CONFIG.kafka_retry_initial_delay_ms,
        CONFIG.kafka_batch_size,
        CONFIG.kafka_linger_ms,
        &CONFIG.kafka_compression_type,
    ) {
        Ok(producer) => {
            info!(
                "✅ Kafka market data producer initialized for topic: {}",
                CONFIG.kafka_market_data_topic
            );
            producer
        }
        Err(e) => {
            error!("Failed to create Kafka market data producer: {}", e);
            std::process::exit(1);
        }
    }
}

fn init_logger() {
    tracing_subscriber::fmt()
        .with_max_level(CONFIG.log_level)
        .with_ansi(true)
        .with_target(false)
        .with_file(true)
        .with_line_number(true)
        .compact()
        .init();

    Config::from_env();
}
