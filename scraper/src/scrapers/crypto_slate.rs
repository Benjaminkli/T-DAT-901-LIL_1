#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{
    clients::ScraperClient,
    extractors::{ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct CryptoSlateScraper;

#[async_trait::async_trait]
impl Scraper for CryptoSlateScraper {
    fn source(&self) -> Source {
        Source::CryptoSlate
    }

    fn extractor(&self, data: &str) -> ExtractorType {
        ExtractorType::Html(HtmlExtractor::new(data.to_string()))
    }

    fn client(&self) -> ScraperClient {
        ScraperClient::Browser(None)
    }

    fn field_selector(&self, field: FieldKey) -> FieldSelector {
        match field {
            FieldKey::Title => FieldSelector::Single {
                css: "h1.single-article__title",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "div.single-article__excerpt p",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Single {
                css: "div.single-article__content",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Authors => FieldSelector::Multi {
                css: "span.single-article__author a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Tags => FieldSelector::Multi {
                css: "div.single-article__tags a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "div.single-article__featured-image img",
                kind: SelectorKind::Attribute("src"),
                transform: None,
            },
            FieldKey::PublishedAt => FieldSelector::Single {
                css: "time.single-article__date",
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
                css: "div.list-card > article > a",
                kind: SelectorKind::Attribute("href"),
                transform: None,
            },
            _ => FieldSelector::None,
        }
    }
}

#[cfg(debug_assertions)]
impl ScraperDebug for CryptoSlateScraper {}
