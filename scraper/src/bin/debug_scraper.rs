mod debug;

use tracing::error;
use warp::Filter;

use debug::*;

#[tokio::main]
#[cfg(debug_assertions)]
async fn main() {
    use std::sync::Arc;

    use cryptoviz::{
        configs::{CONFIG, config::Config},
        scrapers::{
            BitcoinMagazineScraper, CoinDeskScraper, CoinTelegraphScraper, CryptoSlateScraper,
            DecryptScraper, NewsBTCScraper, ScraperDebug, TheBlockScraper,
        },
    };
    use tokio::sync::RwLock;

    tracing_subscriber::fmt()
        .with_max_level(CONFIG.log_level)
        .with_ansi(true)
        .with_target(false)
        .with_file(true)
        .with_line_number(true)
        .compact()
        .init();

    Config::from_env();

    let scrapers: Vec<Arc<dyn ScraperDebug + Send + Sync>> = vec![
        Arc::new(BitcoinMagazineScraper),
        Arc::new(CoinTelegraphScraper),
        Arc::new(TheBlockScraper),
        Arc::new(CoinDeskScraper),
        Arc::new(DecryptScraper),
        Arc::new(NewsBTCScraper),
        Arc::new(CryptoSlateScraper),
    ];

    let data: ScraperMap = Arc::new(RwLock::new(Vec::new()));
    let data_clone = data.clone();

    // Canal broadcast pour notifier les clients WebSocket
    let (tx, _rx) = tokio::sync::broadcast::channel::<String>(100);
    let tx_clone = tx.clone();

    tokio::spawn(async move {
        loop {
            tracing::info!("Starting new scrape cycle...");

            // Notifier que le cycle commence
            let state = DashboardState {
                scrapers: data_clone.read().await.clone(),
                scraping_in_progress: true,
            };
            let _ = tx_clone.send(serde_json::to_string(&state).unwrap_or_default());

            for scraper in scrapers.iter() {
                use cryptoviz::clients::ScraperClient;

                let scraper_name = scraper.source().to_string();
                let source_url = scraper.source().get_url().to_string();
                let client_type = match scraper.client() {
                    ScraperClient::Http => "HTTP".to_string(),
                    ScraperClient::Browser(_) => "HEADLESS_BROWSER".to_string(),
                };

                // Marquer comme FETCHING
                {
                    let mut data = data_clone.write().await;
                    if let Some(pos) = data.iter().position(|d| d.name == scraper_name) {
                        data[pos].status = ScraperStatus::Fetching;
                    } else {
                        data.push(ScraperData {
                            name: scraper_name.clone(),
                            source_url: source_url.clone(),
                            client_type: client_type.clone(),
                            html: String::new(),
                            json: serde_json::json!({}),
                            status: ScraperStatus::Fetching,
                            fetch_time_ms: 0,
                            parse_time_ms: 0,
                            error_message: None,
                        });
                    }
                }

                let fetch_start = std::time::Instant::now();
                match scraper.fetcher(1).await.into_iter().next() {
                    Some(first) => {
                        let fetch_time_ms = fetch_start.elapsed().as_millis();

                        // Marquer comme SCRAPING
                        {
                            let mut data = data_clone.write().await;
                            if let Some(pos) = data.iter().position(|d| d.name == scraper_name) {
                                data[pos].status = ScraperStatus::Scraping;
                                data[pos].fetch_time_ms = fetch_time_ms;
                            }
                        }

                        let highlighted = scraper.highlight_debug(first.clone()).await;
                        let parse_start = std::time::Instant::now();
                        match scraper.extract_debug(first).await {
                            Ok(json) => {
                                let parse_time_ms = parse_start.elapsed().as_millis();
                                let mut data = data_clone.write().await;
                                if let Some(pos) = data.iter().position(|d| d.name == scraper_name)
                                {
                                    data[pos] = ScraperData {
                                        name: scraper_name.clone(),
                                        source_url: source_url.clone(),
                                        client_type: client_type.clone(),
                                        html: highlighted,
                                        json,
                                        status: ScraperStatus::Ready,
                                        fetch_time_ms,
                                        parse_time_ms,
                                        error_message: None,
                                    };
                                } else {
                                    data.push(ScraperData {
                                        name: scraper_name.clone(),
                                        source_url: source_url.clone(),
                                        client_type: client_type.clone(),
                                        html: highlighted,
                                        json,
                                        status: ScraperStatus::Ready,
                                        fetch_time_ms,
                                        parse_time_ms,
                                        error_message: None,
                                    });
                                }
                                tracing::info!("Scraped {} successfully", scraper_name);
                            }
                            Err(e) => {
                                let parse_time_ms = parse_start.elapsed().as_millis();
                                let error_str = format!("{:?}", e);
                                error!("Failed to parse data for {}: {}", scraper_name, error_str);

                                // Analyser l'erreur pour donner un message clair
                                let error_message = analyze_error(&error_str, &highlighted);

                                let mut data = data_clone.write().await;
                                let empty_json = serde_json::json!({"error": error_str});
                                if let Some(pos) = data.iter().position(|d| d.name == scraper_name)
                                {
                                    data[pos] = ScraperData {
                                        name: scraper_name.clone(),
                                        source_url: source_url.clone(),
                                        client_type: client_type.clone(),
                                        html: highlighted,
                                        json: empty_json,
                                        status: ScraperStatus::ErrorParsing,
                                        fetch_time_ms,
                                        parse_time_ms,
                                        error_message: Some(error_message),
                                    };
                                } else {
                                    data.push(ScraperData {
                                        name: scraper_name.clone(),
                                        source_url: source_url.clone(),
                                        client_type: client_type.clone(),
                                        html: highlighted,
                                        json: empty_json,
                                        status: ScraperStatus::ErrorParsing,
                                        fetch_time_ms,
                                        parse_time_ms,
                                        error_message: Some(error_message),
                                    });
                                }
                            }
                        }
                    }
                    None => {
                        let fetch_time_ms = fetch_start.elapsed().as_millis();
                        error!("Failed to fetch data for {}", scraper_name);

                        let error_message = "No data returned from fetcher. Possible causes: Network error, timeout, or bot detection".to_string();

                        let mut data = data_clone.write().await;
                        let empty_json = serde_json::json!({"error": "Failed to fetch data"});
                        if let Some(pos) = data.iter().position(|d| d.name == scraper_name) {
                            data[pos] = ScraperData {
                                name: scraper_name.clone(),
                                source_url: source_url.clone(),
                                client_type: client_type.clone(),
                                html: String::new(),
                                json: empty_json,
                                status: ScraperStatus::ErrorFetching,
                                fetch_time_ms,
                                parse_time_ms: 0,
                                error_message: Some(error_message.clone()),
                            };
                        } else {
                            data.push(ScraperData {
                                name: scraper_name.clone(),
                                source_url: source_url.clone(),
                                client_type: client_type.clone(),
                                html: String::new(),
                                json: empty_json,
                                status: ScraperStatus::ErrorFetching,
                                fetch_time_ms,
                                parse_time_ms: 0,
                                error_message: Some(error_message),
                            });
                        }
                    }
                }
            }

            // Notifier que le cycle est terminé
            let state = DashboardState {
                scrapers: data_clone.read().await.clone(),
                scraping_in_progress: false,
            };
            let _ = tx_clone.send(serde_json::to_string(&state).unwrap_or_default());

            tracing::info!("Scrape cycle completed");
            tokio::time::sleep(tokio::time::Duration::from_secs(10)).await;
        }
    });

    let data_filter = warp::any().map(move || data.clone());
    let ws_tx = warp::any().map(move || tx.clone());

    let index = warp::path::end()
        .and(data_filter.clone())
        .and_then(handle_index);

    let scraper_route = warp::path!("scraper" / String)
        .and(data_filter.clone())
        .and_then(handle_scraper);

    let raw_route = warp::path!("raw" / String)
        .and(data_filter.clone())
        .and_then(handle_raw);

    let ws_route = warp::path("ws")
        .and(warp::ws())
        .and(ws_tx)
        .map(|ws: warp::ws::Ws, tx| {
            ws.on_upgrade(move |websocket| handle_websocket(websocket, tx))
        });

    let routes = index.or(scraper_route).or(raw_route).or(ws_route);

    tracing::info!("Debug server starting on http://127.0.0.1:8080");
    tracing::info!("Open http://localhost:8080 in your browser");

    warp::serve(routes).run(([127, 0, 0, 1], 8080)).await;
}
