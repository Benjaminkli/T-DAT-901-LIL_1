#[cfg(debug_assertions)]
use crate::scrapers::ScraperDebug;
use crate::{
    clients::ScraperClient,
    extractors::{ExtractorType, HtmlExtractor},
    fields::{FieldKey, FieldSelector, FieldValue, SelectorKind},
    models::Source,
    scrapers::Scraper,
};

pub struct NewsBTCScraper;

#[async_trait::async_trait]
impl Scraper for NewsBTCScraper {
    fn source(&self) -> Source {
        Source::NewsBTC
    }

    fn extractor(&self, data: &str) -> ExtractorType {
        ExtractorType::Html(HtmlExtractor::new(data.to_string()))
    }

    fn client(&self) -> crate::clients::ScraperClient {
        ScraperClient::Http
    }

    fn field_selector(&self, field: FieldKey) -> FieldSelector {
        match field {
            FieldKey::Title => FieldSelector::Single {
                css: "h1.jeg_post_title",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Summary => FieldSelector::Single {
                css: "#ftwp-postcontent > p:first-child, .inner-content > p:first-child",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Content => FieldSelector::Multi {
                css: "#ftwp-postcontent > p, .inner-content > p",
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
                css: "div.jeg_meta_author__name a",
                kind: SelectorKind::Text,
                transform: None,
            },
            FieldKey::Images => FieldSelector::Multi {
                css: "figure.block-article__figure img",
                kind: SelectorKind::Attribute("src"),
                transform: None,
            },
            FieldKey::PublishedAt => FieldSelector::Single {
                css: "div.jeg_meta_date div:first-child",
                kind: SelectorKind::Text,
                transform: Some(|v| match v {
                    FieldValue::Text(s) => {
                        let s = s.trim();
                        // Split by ':' and take the part after the first ':'
                        let date_str = if let Some((_prefix, date_part)) = s.split_once(':') {
                            date_part.trim()
                        } else {
                            s
                        };

                        // Try to parse the date string
                        // Format: "November 11, 2025 12:00 pm"
                        if let Ok(dt) =
                            chrono::NaiveDateTime::parse_from_str(date_str, "%B %d, %Y %I:%M %P")
                        {
                            // Convert to timestamp (assuming UTC)
                            let timestamp = dt.and_utc().timestamp();
                            FieldValue::Timestamp(timestamp)
                        } else {
                            // If parsing fails, keep as text
                            FieldValue::Text(date_str.to_string())
                        }
                    }
                    other => other,
                }),
            },
            FieldKey::Metadata => FieldSelector::Metadata {
                selector: vec![("name", "description"), ("property", "og:title")],
            },
            FieldKey::ArticleLinks => FieldSelector::Multi {
                css: "figure.block-article__figure",
                kind: SelectorKind::Attribute("data-page"),
                transform: None,
            },
            _ => FieldSelector::None,
        }
    }
}

#[cfg(debug_assertions)]
impl ScraperDebug for NewsBTCScraper {}
