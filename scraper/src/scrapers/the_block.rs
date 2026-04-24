#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{
    clients::ScraperClient,
    extractors::{ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct TheBlockScraper;

#[async_trait::async_trait]
impl Scraper for TheBlockScraper {
    fn source(&self) -> Source {
        Source::TheBlock
    }

    fn extractor(&self, data: &str) -> ExtractorType {
        ExtractorType::Html(HtmlExtractor::new(data.to_string()))
    }

    fn client(&self) -> crate::clients::ScraperClient {
        ScraperClient::Browser(None)
    }

    fn field_selector(&self, field: FieldKey) -> FieldSelector {
        match field {
            FieldKey::Title => FieldSelector::Single {
                css: "h1.article-headline",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "h2.article-subheadline",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Single {
                css: "div.article-body",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Authors => FieldSelector::Multi {
                css: "span.article-author a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Tags => FieldSelector::Multi {
                css: "a.article-topic",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "figure.article-featured-image img",
                kind: SelectorKind::Attribute("src"),
                transform: None,
            },
            FieldKey::PublishedAt => FieldSelector::Single {
                css: "time.article-timestamp",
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
                css: "a.articleCard__link",
                kind: SelectorKind::Attribute("href"),
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        tracing::warn!("ArticleLinks - Original links: {:?}", list);
                        let links = list
                            .into_iter()
                            .map(|s| {
                                if s.starts_with("http") {
                                    s
                                } else {
                                    format!("https://www.theblock.co{}", s)
                                }
                            })
                            .collect::<Vec<_>>();
                        tracing::warn!("ArticleLinks - Transformed links: {:?}", links);
                        FieldValue::TextList(links)
                    }
                    other => other,
                }),
            },
            _ => FieldSelector::None,
        }
    }
}

#[cfg(debug_assertions)]
impl ScraperDebug for TheBlockScraper {}
