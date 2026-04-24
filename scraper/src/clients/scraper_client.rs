#[derive(Clone, Debug)]
pub enum BrowserAction {
    None,
    Click(String),
    Wait(f64),
    WaitFor(String),
}
use once_cell::sync::OnceCell;
use std::{error::Error, sync::Arc};

use crate::{
    cache::RedisCache,
    clients::{BROWSER_POOL, HTTP_CLIENT},
};

// Global Redis cache and TTL
static REDIS_CACHE: OnceCell<Arc<RedisCache>> = OnceCell::new();
static CACHE_TTL: OnceCell<u64> = OnceCell::new();

/// Client used by a scraper: either HTTP (reqwest) or Headless Chrome (with elements wait and click action if needed (cookie modal))
#[derive(Clone)]
pub enum ScraperClient {
    Http,
    Browser(Option<Vec<BrowserAction>>),
}

impl ScraperClient {
    /// Initialize the global cache (should be called once at startup)
    pub fn init_cache(cache: Arc<RedisCache>, ttl_seconds: u64) {
        let _ = REDIS_CACHE.set(cache);
        let _ = CACHE_TTL.set(ttl_seconds);
    }

    pub async fn get(&self, url: &str) -> Result<String, Box<dyn Error>> {
        match self {
            ScraperClient::Http => {
                // Try Redis cache first if available
                if let Some(cache) = REDIS_CACHE.get() {
                    if cache.is_enabled() {
                        let cache_key = format!("http:{}", url);
                        // Check cache
                        if let Ok(Some(cached_html)) = cache.get_string(&cache_key).await {
                            tracing::debug!("✅ HTTP Cache HIT for {}", url);
                            crate::metrics::HTTP_CACHE_HITS
                                .with_label_values(&["http"])
                                .inc();
                            return Ok(cached_html);
                        }
                        tracing::debug!("❌ HTTP Cache MISS for {}", url);
                        crate::metrics::HTTP_CACHE_MISSES
                            .with_label_values(&["http"])
                            .inc();
                    }
                }
                // Fetch from network
                let response = HTTP_CLIENT.get(url).send().await?;
                let body = response.text().await?;
                // Store in cache if available
                if let Some(cache) = REDIS_CACHE.get() {
                    if cache.is_enabled() {
                        let cache_key = format!("http:{}", url);
                        let ttl = CACHE_TTL.get().copied().unwrap_or(60);
                        if let Err(e) = cache.set_string(&cache_key, &body, ttl).await {
                            tracing::warn!("Failed to cache HTTP response for {}: {}", url, e);
                        }
                    }
                }
                Ok(body)
            }
            ScraperClient::Browser(actions) => {
                // Try Redis cache first if available
                if let Some(cache) = REDIS_CACHE.get() {
                    if cache.is_enabled() {
                        let cache_key = format!("browser:{}", url);
                        // Check cache
                        if let Ok(Some(cached_html)) = cache.get_string(&cache_key).await {
                            tracing::debug!("✅ Browser Cache HIT for {}", url);
                            crate::metrics::HTTP_CACHE_HITS
                                .with_label_values(&["browser"])
                                .inc();
                            return Ok(cached_html);
                        }
                        tracing::debug!("❌ Browser Cache MISS for {}", url);
                        crate::metrics::HTTP_CACHE_MISSES
                            .with_label_values(&["browser"])
                            .inc();
                    }
                }
                // Fetch with headless browser
                let browser = BROWSER_POOL.acquire_tab().await;
                let tab = browser.tab().clone();
                tab.navigate_to(url)?;
                tab.wait_until_navigated()?;
                if let Some(actions) = actions {
                    for action in actions {
                        match action {
                            BrowserAction::Click(sel) => {
                                tracing::info!("Clicking selector: {}", sel);
                                let sel_json = serde_json::to_string(&sel).unwrap_or_default();
                                let click_script = format!(
                                    r#"
                                    (() => {{
                                        const el = document.querySelector({sel_json});
                                        if (el) {{
                                            el.click();
                                        }}
                                    }})()
                                    "#,
                                );
                                let _ = tab.evaluate(&click_script, false);
                            }
                            BrowserAction::Wait(secs) => {
                                tracing::info!("Waiting {} seconds", secs);
                                std::thread::sleep(std::time::Duration::from_secs_f64(*secs));
                            }
                            BrowserAction::WaitFor(sel) => {
                                tracing::info!("Waiting for selector: {}", sel);
                                let _ = tab.wait_for_element(sel);
                            }
                            BrowserAction::None => {}
                        }
                    }
                }
                let content = tab.get_content()?;
                // Store in cache if available
                if let Some(cache) = REDIS_CACHE.get() {
                    if cache.is_enabled() {
                        let cache_key = format!("browser:{}", url);
                        let ttl = CACHE_TTL.get().copied().unwrap_or(60);
                        if let Err(e) = cache.set_string(&cache_key, &content, ttl).await {
                            tracing::warn!("Failed to cache Browser response for {}: {}", url, e);
                        }
                    }
                }
                Ok(content)
            }
        }
    }
}
