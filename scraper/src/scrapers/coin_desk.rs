use crate::clients::BrowserAction;
#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{clients::ScraperClient, extractors::ExtractorType};

use crate::{
    extractors::HtmlExtractor,
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct CoinDeskScraper;

#[async_trait::async_trait]
impl Scraper for CoinDeskScraper {
    fn source(&self) -> Source {
        Source::CoinDesk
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
                css: "h1.font-headline-lg.font-medium",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "h2.text-black.tracking-normal",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Multi {
                css: "div.article-content-wrapper p",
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
                css: "div.text-black.tracking-normal a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Tags => FieldSelector::Multi {
                css: "a[href*=\"/tag/\"]",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "div.article-content-wrapper figure img",
                kind: SelectorKind::Attribute("src"),
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let images = list
                            .into_iter()
                            .map(|src| {
                                if src.starts_with("/_next/image?url=") {
                                    // Parse the url param
                                    if let Some(url_start) = src.find("url=") {
                                        let url = &src[url_start + 4..];
                                        let decoded = url.split('&').next().unwrap_or(url);
                                        let decoded = percent_encoding::percent_decode_str(decoded)
                                            .decode_utf8_lossy();
                                        decoded.to_string()
                                    } else {
                                        src
                                    }
                                } else {
                                    src
                                }
                            })
                            .collect::<Vec<_>>();
                        FieldValue::TextList(images)
                    }
                    other => other,
                }),
            },
            FieldKey::PublishedAt => FieldSelector::Multi {
                css: "div.text-sm.tracking-normal.text-charcoal-600 span",
                kind: SelectorKind::Text,
                transform: Some(|v| match v {
                    FieldValue::TextList(list) => {
                        let date_text = list
                            .last()
                            .or_else(|| list.first())
                            .cloned()
                            .unwrap_or_default();

                        // Extract only the date part, removing "Published" or "Updated" prefix
                        let date_only = if let Some(pos) = date_text.find("Published") {
                            date_text[pos + 9..].trim_start().to_string()
                        } else if let Some(pos) = date_text.find("Updated") {
                            date_text[pos + 7..].trim_start().to_string()
                        } else {
                            date_text.clone()
                        };

                        // Try RFC3339 first
                        if let Ok(dt) = chrono::DateTime::parse_from_rfc3339(&date_only) {
                            FieldValue::Timestamp(dt.timestamp())
                        } else {
                            // Clean up: replace 'p.m.'/'a.m.' with 'PM'/'AM', remove non-breaking spaces
                            let cleaned = date_only
                                .replace('\u{202f}', " ")
                                .replace("p.m.", "PM")
                                .replace("a.m.", "AM")
                                .replace("p.m", "PM")
                                .replace("a.m", "AM")
                                .replace("pm", "PM")
                                .replace("am", "AM");

                            if let Ok(ndt) = chrono::NaiveDateTime::parse_from_str(
                                &cleaned,
                                "%b %d, %Y, %I:%M %p",
                            ) {
                                let dt =
                                    chrono::DateTime::<chrono::Utc>::from_utc(ndt, chrono::Utc);
                                FieldValue::Timestamp(dt.timestamp())
                            } else {
                                FieldValue::Text(date_only)
                            }
                        }
                    }
                    other => other,
                }),
            },
            FieldKey::ArticleLinks => FieldSelector::Multi {
                css: "a[href*=\"/markets/\"]",
                kind: SelectorKind::Attribute("href"),
                transform: Some(|v| match v {
                    FieldValue::TextList(s) => FieldValue::TextList(
                        s.iter()
                            .map(|s| {
                                tracing::info!("url: {}", s);
                                if s.starts_with("http") {
                                    s.to_string()
                                } else {
                                    format!("https://www.coindesk.com{s}")
                                }
                            })
                            .collect(),
                    ),
                    other => other,
                }),
            },
            _ => FieldSelector::None,
        }
    }
}

#[cfg(debug_assertions)]
impl ScraperDebug for CoinDeskScraper {}
