use std::collections::HashMap;

use tracing::{error, warn, debug};

use futures::{StreamExt, stream::FuturesUnordered};
use reqwest::Url;

use crate::{
    cache::UrlDeduplicator,
    clients::ScraperClient,
    extractors::{DataExtractor, ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector},
    models::{Article, Source},
    utils::{TickerClass, encrypt_article_id, hash_article},
};

#[async_trait::async_trait]
pub trait Scraper: Send + Sync {
    fn source(&self) -> Source;
    fn extractor(&self, data: &str) -> ExtractorType;
    fn field_selector(&self, field: FieldKey) -> FieldSelector;
    fn client(&self) -> ScraperClient;

    fn parser(&self, data: Vec<(String, String)>) -> Vec<Article> {
        data.into_iter()
            .filter_map(|(id, data)| {
                let extractor = self.extractor(&data);

                let get_field =
                    |key: FieldKey| -> _ { self.field_selector(key).get_value(&extractor) };

                let title: String = get_field(FieldKey::Title).try_into().unwrap_or_default();
                let content: String = get_field(FieldKey::Content).try_into().unwrap_or_default();

                if title.trim().is_empty() || content.trim().is_empty() {
                    let mut empty_fields = Vec::new();
                    if title.trim().is_empty() {
                        empty_fields.push("title");
                    }
                    if content.trim().is_empty() {
                        empty_fields.push("content");
                    }
                    error!(
                        "Article {} has empty field(s): {}, skipping",
                        id,
                        empty_fields.join(", ")
                    );
                    return None;
                }

                let categories: Vec<String> = get_field(FieldKey::Categories)
                    .try_into()
                    .unwrap_or_default();
                let summary: String = get_field(FieldKey::Summary).try_into().unwrap_or_default();
                let tags: Vec<String> = get_field(FieldKey::Tags).try_into().unwrap_or_default();
                let authors: Vec<String> =
                    get_field(FieldKey::Authors).try_into().unwrap_or_default();
                let metadata: Option<HashMap<String, String>> =
                    Some(get_field(FieldKey::Metadata).try_into().unwrap_or_default());
                let tickers: Vec<String> =
                    get_field(FieldKey::Tickers).try_into().unwrap_or_default();

                let tickers = if tickers.is_empty() {
                    let texts = vec![
                        title.clone(),
                        summary.clone(),
                        content.clone(),
                        tags.join(", "),
                        categories.join(", "),
                    ];

                    TickerClass::from_texts(&texts)
                        .into_iter()
                        .map(|tc| tc.label().to_string())
                        .collect()
                } else {
                    tickers
                };

                let content_hash: String = hash_article(
                    &title,
                    &content,
                    &categories,
                    &summary,
                    &tags,
                    &tickers,
                    &authors,
                );

                Some(Article {
                    article_id: encrypt_article_id(&id),
                    source: self.source(),
                    canonical_url: Url::parse(&id)
                        .map(|mut url| {
                            url.set_query(None);
                            url.set_fragment(None);
                            url.to_string()
                        })
                        .unwrap_or_else(|_| id.to_string()),
                    url: id.to_string(),
                    title,
                    content,
                    authors,
                    published_at: Some(
                        get_field(FieldKey::PublishedAt)
                            .try_into()
                            .unwrap_or_default(),
                    ),
                    images: get_field(FieldKey::Images).try_into().unwrap_or_default(),
                    categories,
                    tags,
                    summary,
                    metadata,
                    tickers,
                    fetched_at: chrono::Utc::now().timestamp(),
                    content_hash,
                })
            })
            .collect()
    }

    async fn fetcher(&self, limit: usize) -> Vec<(String, String)> {
        self.fetcher_with_dedup(limit, None).await
    }

    async fn fetcher_with_dedup(&self, limit: usize, deduplicator: Option<&UrlDeduplicator>) -> Vec<(String, String)> {
        let url = self.source().get_url();
        let client = self.client();
        let source_name = self.source().to_string();

        let html = match client.get(url).await {
            Ok(content) => content,
            Err(err) => {
                error!("Error fetching URL {}: {}", url, err);
                return Vec::new();
            }
        };

        let link_selector = self.field_selector(FieldKey::ArticleLinks);
        let html_clone = html.clone();

        let links = tokio::task::spawn_blocking(move || {
            let extractor = ExtractorType::Html(HtmlExtractor::new(html_clone));

            let mut links: Vec<String> = link_selector
                .get_value(&extractor)
                .try_into()
                .unwrap_or_default();

            if links.len() > limit {
                links.truncate(limit);
            }
            links
        })
        .await
        .unwrap();

        // Filter already-seen URLs if deduplicator is provided
        let mut filtered_links = Vec::new();
        let mut skipped_count = 0;

        if let Some(dedup) = deduplicator {
            for link in links {
                match dedup.is_seen(&source_name, &link).await {
                    Ok(true) => {
                        debug!("Skipping already-seen URL: {}", link);
                        skipped_count += 1;
                    }
                    Ok(false) => {
                        filtered_links.push(link);
                    }
                    Err(e) => {
                        // Fail open: if Redis is down, assume URL is new
                        warn!("URL dedup check failed for {}: {}, assuming new", link, e);
                        filtered_links.push(link);
                    }
                }
            }

            if skipped_count > 0 {
                debug!("Skipped {} already-seen URLs for {}", skipped_count, source_name);
            }
        } else {
            filtered_links = links;
        }

        let mut futures = FuturesUnordered::new();
        for link in filtered_links.iter() {
            let client_clone = client.clone();
            let link_clone = link.clone();
            futures.push(async move {
                match client_clone.get(&link_clone).await {
                    Ok(content) => Some((link_clone, content)),
                    Err(err) => {
                        error!("Error fetching article {}: {}", link_clone, err);
                        None
                    }
                }
            });
        }

        let mut articles = Vec::new();
        while let Some(result) = futures.next().await {
            if let Some(article) = result {
                articles.push(article);
            }
        }

        // Mark URLs as seen after successful fetch
        if let Some(dedup) = deduplicator {
            for (url, _) in articles.iter() {
                if let Err(e) = dedup.mark_seen(&source_name, url).await {
                    warn!("Failed to mark URL as seen {}: {}", url, e);
                }
            }
        }

        articles
    }
}

#[async_trait::async_trait]
#[cfg(debug_assertions)]
pub trait ScraperDebug: Scraper {
    async fn highlight_debug(&self, first_fetch: (String, String)) -> String {
        let extractor = self.extractor(&first_fetch.1);
        let fields = vec![
            (FieldKey::Title, self.field_selector(FieldKey::Title)),
            (FieldKey::Content, self.field_selector(FieldKey::Content)),
            (FieldKey::Authors, self.field_selector(FieldKey::Authors)),
            (
                FieldKey::PublishedAt,
                self.field_selector(FieldKey::PublishedAt),
            ),
            (FieldKey::Images, self.field_selector(FieldKey::Images)),
            (
                FieldKey::Categories,
                self.field_selector(FieldKey::Categories),
            ),
            (FieldKey::Tags, self.field_selector(FieldKey::Tags)),
            (FieldKey::Summary, self.field_selector(FieldKey::Summary)),
            (FieldKey::Metadata, self.field_selector(FieldKey::Metadata)),
        ];

        extractor
            .highlight(fields)
            .unwrap_or_else(|| "Error during highlight".to_string())
    }

    async fn extract_debug(
        &self,
        first_fetch: (String, String),
    ) -> Result<serde_json::Value, String> {
        use serde_json::json;

        let mut articles = self.parser(vec![first_fetch]);

        if let Some(article) = articles.pop() {
            if article.title.is_empty() && article.content.is_empty() {
                Err(
                    "Required fields are empty: both title and content could not be extracted"
                        .to_string(),
                )
            } else {
                Ok(json!(article))
            }
        } else {
            Err("Parser returned no articles".to_string())
        }
    }
}
