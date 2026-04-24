use crate::debug::types::ScraperMap;

lazy_static::lazy_static! {
    static ref INDEX_TEMPLATE: String = std::fs::read_to_string("templates/index.html")
        .unwrap_or_else(|_| String::from("<html><body>{{CONTENT}}</body></html>"));
    static ref SCRAPER_TEMPLATE: String = std::fs::read_to_string("templates/scraper.html")
        .unwrap_or_else(|_| String::from("<html><body><pre>{{JSON_CONTENT}}</pre></body></html>"));
    static ref RAW_TEMPLATE: String = std::fs::read_to_string("templates/raw.html").unwrap_or_else(
        |_| String::from("<html><body><iframe srcdoc='{{HTML_CONTENT}}'></iframe></body></html>")
    );
}

#[cfg(debug_assertions)]
pub async fn handle_index(data: ScraperMap) -> Result<impl warp::Reply, warp::Rejection> {
    use crate::debug::types::ScraperStatus;

    let scrapers = data.read().await;

    let content = if scrapers.is_empty() {
        String::from(r#"<div class="empty">Waiting for first scrape cycle...</div>"#)
    } else {
        let mut cards = String::from("<div class='grid'>");
        for scraper_data in scrapers.iter() {
            let (status_class, status_text) = match scraper_data.status {
                ScraperStatus::Fetching => ("fetching", "FETCHING"),
                ScraperStatus::Scraping => ("scraping", "SCRAPING"),
                ScraperStatus::Ready => ("ready", "READY"),
                ScraperStatus::ErrorFetching => ("error-fetching", "ERROR FETCHING"),
                ScraperStatus::ErrorParsing => ("error-parsing", "ERROR PARSING"),
            };

            let stats = if scraper_data.fetch_time_ms > 0 || scraper_data.parse_time_ms > 0 {
                format!(
                    r#"<div class="stats">⚡ Fetch: {}ms | 🔍 Parse: {}ms</div>"#,
                    scraper_data.fetch_time_ms, scraper_data.parse_time_ms
                )
            } else {
                String::new()
            };

            let error_tooltip = scraper_data
                .error_message
                .as_ref()
                .map(|msg| format!(r#"<div class="error-tooltip">{}</div>"#, msg))
                .unwrap_or_default();

            let status_with_title = if let Some(error_msg) = &scraper_data.error_message {
                format!(
                    r#"<span class="status {}" title="{}">{}</span>"#,
                    status_class, error_msg, status_text
                )
            } else {
                format!(
                    r#"<span class="status {}">{}</span>"#,
                    status_class, status_text
                )
            };

            cards.push_str(&format!(
                r#"<div class="card">{}{}<h2>{}</h2><div class="info-line">🔗 <a href="{}" target="_blank" class="source-link">{}</a></div><div class="info-line">🖥️ Client: <strong>{}</strong></div>{}<a href="/scraper/{}" class="btn">View Article JSON</a><a href="/raw/{}" class="btn">View Raw HTML</a></div>"#,
                status_with_title,
                error_tooltip,
                scraper_data.name,
                scraper_data.source_url,
                scraper_data.source_url,
                scraper_data.client_type,
                stats,
                scraper_data.name,
                scraper_data.name
            ));
        }
        cards.push_str("</div>");
        cards
    };

    let html = INDEX_TEMPLATE.replace("{{CONTENT}}", &content);
    Ok(warp::reply::html(html))
}

#[cfg(debug_assertions)]
pub async fn handle_scraper(
    name: String,
    data: ScraperMap,
) -> Result<impl warp::Reply, warp::Rejection> {
    use crate::debug::types::ScraperStatus;

    let scrapers = data.read().await;

    for scraper_data in scrapers.iter() {
        if scraper_data.name.eq_ignore_ascii_case(&name) {
            // Serialize JSON for JavaScript (not as a string, but as raw JSON)
            let json_str =
                serde_json::to_string(&scraper_data.json).unwrap_or_else(|_| "{}".to_string());

            let (status_class, status_text) = match scraper_data.status {
                ScraperStatus::Fetching => ("fetching", "FETCHING"),
                ScraperStatus::Scraping => ("scraping", "SCRAPING"),
                ScraperStatus::Ready => ("ready", "READY"),
                ScraperStatus::ErrorFetching => ("error-fetching", "ERROR FETCHING"),
                ScraperStatus::ErrorParsing => ("error-parsing", "ERROR PARSING"),
            };

            let stats = if scraper_data.fetch_time_ms > 0 || scraper_data.parse_time_ms > 0 {
                format!(
                    "⚡ Fetch: {}ms | 🔍 Parse: {}ms",
                    scraper_data.fetch_time_ms, scraper_data.parse_time_ms
                )
            } else {
                String::from("No timing data")
            };

            // Extract the URL of the article (json is a single article object, not an array)
            let article_url = scraper_data
                .json
                .get("url")
                .and_then(|u| u.as_str())
                .unwrap_or("");

            let error_message = scraper_data
                .error_message
                .as_ref()
                .map(|s| s.as_str())
                .unwrap_or("");

            let html = SCRAPER_TEMPLATE
                .replace("{{SCRAPER_NAME}}", &scraper_data.name)
                .replace("{{STATUS}}", status_text)
                .replace("{{STATUS_CLASS}}", status_class)
                .replace("{{SOURCE_URL}}", &scraper_data.source_url)
                .replace("{{CLIENT_TYPE}}", &scraper_data.client_type)
                .replace("{{STATS}}", &stats)
                .replace("{{ARTICLE_URL}}", article_url)
                .replace("{{ERROR_MESSAGE}}", error_message)
                .replace("{{JSON_CONTENT}}", &json_str);
            return Ok(warp::reply::html(html));
        }
    }

    Ok(warp::reply::html("<h1>Scraper not found</h1>".to_string()))
}

#[cfg(debug_assertions)]
pub async fn handle_raw(
    name: String,
    data: ScraperMap,
) -> Result<impl warp::Reply, warp::Rejection> {
    use crate::debug::types::ScraperStatus;

    let scrapers = data.read().await;

    for scraper_data in scrapers.iter() {
        if scraper_data.name.eq_ignore_ascii_case(&name) {
            let html_content = scraper_data
                .html
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");

            let (status_class, status_text) = match scraper_data.status {
                ScraperStatus::Fetching => ("fetching", "FETCHING"),
                ScraperStatus::Scraping => ("scraping", "SCRAPING"),
                ScraperStatus::Ready => ("ready", "READY"),
                ScraperStatus::ErrorFetching => ("error-fetching", "ERROR FETCHING"),
                ScraperStatus::ErrorParsing => ("error-parsing", "ERROR PARSING"),
            };

            let stats = if scraper_data.fetch_time_ms > 0 || scraper_data.parse_time_ms > 0 {
                format!(
                    "⚡ Fetch: {}ms | 🔍 Parse: {}ms",
                    scraper_data.fetch_time_ms, scraper_data.parse_time_ms
                )
            } else {
                String::from("No timing data")
            };

            // Extract the URL of the article (json is a single article object, not an array)
            let article_url = scraper_data
                .json
                .get("url")
                .and_then(|u| u.as_str())
                .unwrap_or("");

            let error_message = scraper_data
                .error_message
                .as_ref()
                .map(|s| s.as_str())
                .unwrap_or("");

            let html = RAW_TEMPLATE
                .replace("{{SCRAPER_NAME}}", &scraper_data.name)
                .replace("{{STATUS}}", status_text)
                .replace("{{STATUS_CLASS}}", status_class)
                .replace("{{SOURCE_URL}}", &scraper_data.source_url)
                .replace("{{CLIENT_TYPE}}", &scraper_data.client_type)
                .replace("{{STATS}}", &stats)
                .replace("{{ARTICLE_URL}}", article_url)
                .replace("{{ERROR_MESSAGE}}", error_message)
                .replace("{{HTML_CONTENT}}", &html_content);
            return Ok(warp::reply::html(html));
        }
    }

    Ok(warp::reply::html("<h1>Scraper not found</h1>".to_string()))
}
