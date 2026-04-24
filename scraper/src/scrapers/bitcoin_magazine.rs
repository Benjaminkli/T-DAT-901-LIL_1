#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{
    clients::ScraperClient,
    extractors::{ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct BitcoinMagazineScraper;

#[async_trait::async_trait]
impl Scraper for BitcoinMagazineScraper {
    fn source(&self) -> Source {
        Source::BitcoinMagazine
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
                css: "h1.tdb-title-text",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Multi {
                css: "div.td-post-content p",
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
                css: "a.tdb-author-name",
                kind: SelectorKind::Text,
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let updated_list: Vec<String> = list
                            .into_iter()
                            .map(|s| s.replace("By ", "").trim().to_string())
                            .filter(|v| !v.is_empty())
                            .collect();
                        FieldValue::TextList(updated_list)
                    }
                    other => other,
                }),
            },
            FieldKey::PublishedAt => FieldSelector::Single {
                css: "time.entry-date.updated.td-module-date",
                kind: SelectorKind::Attribute("datetime"),
                transform: Some(|v| match v {
                    FieldValue::Text(s) => match chrono::DateTime::parse_from_rfc3339(&s) {
                        Ok(dt) => FieldValue::Timestamp(dt.timestamp()),
                        Err(_) => FieldValue::Text(s),
                    },
                    other => other,
                }),
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "img.td-modal-image",
                kind: SelectorKind::Attribute("src"),
                transform: None,
            },
            FieldKey::Categories => FieldSelector::Multi {
                css: "div.tdb-category a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Tags => FieldSelector::Multi {
                css: "ul.tdb-tags li:not(:first-child) a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "div.tdb_single_subtitle p",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Metadata => FieldSelector::Metadata {
                selector: vec![("property", "og:title"), ("name", "description")],
            },
            FieldKey::ArticleLinks => FieldSelector::Multi {
                css: "h3.entry-title a",
                kind: SelectorKind::Attribute("href"),
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let updated_list: Vec<String> = list
                            .into_iter()
                            .map(|s| {
                                if s.starts_with("http") {
                                    s
                                } else if s.starts_with("/") {
                                    format!("https://bitcoinmagazine.com{}", s)
                                } else {
                                    format!("https://bitcoinmagazine.com/{}", s)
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
impl ScraperDebug for BitcoinMagazineScraper {}
