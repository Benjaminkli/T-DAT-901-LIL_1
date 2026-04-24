#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{
    clients::ScraperClient,
    extractors::{ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct DecryptScraper;

#[async_trait::async_trait]
impl Scraper for DecryptScraper {
    fn source(&self) -> Source {
        Source::Decrypt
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
                css: "h1",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "h1 + h2",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Multi {
                css: "p.font-meta-serif-pro.font-normal.text-lg.tracking-px.text-body",
                kind: SelectorKind::Text,
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let joined = list.into_iter().collect::<Vec<_>>().join("\n\n");
                        FieldValue::Text(joined)
                    }
                    other => other,
                }),
            },
            FieldKey::Authors => FieldSelector::Multi {
                css: "a[href*=\"/author/\"]",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Tags => FieldSelector::Multi {
                css: "ul.tags li a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "figure img",
                kind: SelectorKind::Attribute("src"),
                transform: None,
            },
            FieldKey::PublishedAt => FieldSelector::Multi {
                css: "time",
                kind: SelectorKind::Attribute("datetime"),
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let first_date = list.into_iter().next().unwrap_or_default();
                        match chrono::DateTime::parse_from_rfc3339(&first_date) {
                            Ok(dt) => FieldValue::Timestamp(dt.timestamp()),
                            Err(_) => FieldValue::Text(first_date),
                        }
                    }
                    other => other,
                }),
            },
            FieldKey::Metadata => FieldSelector::Metadata {
                selector: vec![("name", "description"), ("property", "og:title")],
            },
            FieldKey::ArticleLinks => FieldSelector::Multi {
                css: "article.linkbox > div > h3 > a",
                kind: SelectorKind::Attribute("href"),
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let updated_list: Vec<String> = list
                            .into_iter()
                            .map(|s| {
                                if s.starts_with("http") {
                                    s
                                } else if s.starts_with("/") {
                                    format!("https://decrypt.co{}", s)
                                } else {
                                    format!("https://decrypt.co/{}", s)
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
impl ScraperDebug for DecryptScraper {}
