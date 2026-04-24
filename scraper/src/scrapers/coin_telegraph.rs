#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{
    clients::ScraperClient,
    extractors::{ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct CoinTelegraphScraper;

#[async_trait::async_trait]
impl Scraper for CoinTelegraphScraper {
    fn source(&self) -> Source {
        Source::CoinTelegraph
    }

    fn extractor(&self, data: &str) -> ExtractorType {
        ExtractorType::Html(HtmlExtractor::new(data.to_string()))
    }

    fn client(&self) -> ScraperClient {
        ScraperClient::Http
    }

    fn field_selector(&self, field: FieldKey) -> FieldSelector {
        match field {
            FieldKey::Title => FieldSelector::Single {
                css: "h1[data-testid='post-title']",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "p[data-testid='post-description']",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Single {
                css: "div[data-testid='html-renderer-container'] p",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Authors => FieldSelector::Multi {
                css: "span[data-testid='author-name']",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Tags => FieldSelector::Multi {
                css: "a[data-testid='post-tag']",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "img[data-testid='post-cover-image']",
                kind: SelectorKind::Attribute("src"),
                transform: None,
            },
            FieldKey::PublishedAt => FieldSelector::Single {
                css: "time[data-testid='publish-date']",
                kind: SelectorKind::Attribute("datetime"),
                transform: Some(|v| match v {
                    FieldValue::Text(s) => match chrono::DateTime::parse_from_rfc3339(&s) {
                        Ok(dt) => FieldValue::Timestamp(dt.timestamp()),
                        Err(_) => FieldValue::Text(s),
                    },
                    other => other,
                }),
            },
            FieldKey::Metadata => FieldSelector::Metadata {
                selector: vec![("name", "description"), ("property", "og:title")],
            },
            FieldKey::ArticleLinks => FieldSelector::Multi {
                css: "a.post-card-inline__figure-link",
                kind: SelectorKind::Attribute("href"),
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let updated_list: Vec<String> = list
                            .into_iter()
                            .map(|s| {
                                if s.starts_with("http") {
                                    s
                                } else {
                                    format!("https://cointelegraph.com{}", s)
                                }
                            })
                            .collect();
                        FieldValue::TextList(updated_list)
                    }
                    other => other,
                }),
            },
            _ => FieldSelector::None,
        }
    }
}

#[cfg(debug_assertions)]
impl ScraperDebug for CoinTelegraphScraper {}
