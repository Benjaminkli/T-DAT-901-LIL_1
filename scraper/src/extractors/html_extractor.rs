use scraper::{Html, Selector};
use std::collections::HashMap;
use tracing::{debug, info, warn};

use crate::extractors::DataExtractor;
#[cfg(debug_assertions)]
use crate::fields::{FieldKey, FieldSelector};

#[derive(Clone)]
pub struct HtmlExtractor {
    #[cfg(debug_assertions)]
    data: String,
    document: Html,
}

impl HtmlExtractor {
    pub fn new(data: String) -> Self {
        let document = Html::parse_document(&data);
        HtmlExtractor {
            #[cfg(debug_assertions)]
            data,
            document,
        }
    }
}

impl DataExtractor for HtmlExtractor {
    fn get_text(&self, selector: &str) -> Option<String> {
        let selector = Selector::parse(selector).ok()?;
        self.document.select(&selector).next().map(|element| {
            element
                .text()
                .collect::<Vec<_>>()
                .join(" ")
                .trim()
                .to_string()
        })
    }

    fn get_all_texts(&self, selector: &str) -> Vec<String> {
        let selector = match Selector::parse(selector) {
            Ok(sel) => sel,
            Err(_) => return vec![],
        };

        self.document
            .select(&selector)
            .map(|element| {
                element
                    .text()
                    .collect::<Vec<_>>()
                    .join(" ")
                    .trim()
                    .to_string()
            })
            .filter(|text| !text.is_empty())
            .collect()
    }

    fn get_attr(&self, selector: &str, attr: &str) -> Option<String> {
        debug!("Getting attribute '{}' using selector '{}'", attr, selector);
        let selector = Selector::parse(selector).ok()?;
        self.document
            .select(&selector)
            .next()
            .and_then(|el| el.value().attr(attr))
            .map(|s| s.to_string())
    }

    fn get_all_attrs(&self, selector: &str, attr: &str) -> Vec<String> {
        debug!(
            "Getting all attributes '{}' using selector '{}'",
            attr, selector
        );
        let selector = match Selector::parse(selector) {
            Ok(sel) => sel,
            Err(_) => return vec![],
        };

        self.document
            .select(&selector)
            .filter_map(|el| el.value().attr(attr).map(|s| s.to_string()))
            .collect()
    }

    fn get_metadata(&self, selector: &[(&str, &str)]) -> HashMap<String, String> {
        let mut metadata = HashMap::new();
        for (name, attr) in selector {
            let selector_str = format!("meta[{}=\"{}\"]", name, attr);
            if let Ok(sel) = Selector::parse(&selector_str) {
                if let Some(element) = self.document.select(&sel).next() {
                    if let Some(content) = element.value().attr("content") {
                        metadata.insert(attr.to_string(), content.to_string());
                    }
                }
            }
        }
        metadata
    }

    #[cfg(debug_assertions)]
    fn highlight(&self, fields: Vec<(FieldKey, FieldSelector)>) -> Option<String> {
        use kuchiki::parse_html;
        use kuchiki::traits::TendrilSink;
        use tracing::info;

        debug!("Highlighting started, received {} fields", fields.len());

        let parser = parse_html().one(self.data.as_str());

        for (key, selector) in fields {
            debug!("Processing field: {:?}", key);

            let selectors: Vec<(&str, &str)> = match selector {
                FieldSelector::Single { css, .. } | FieldSelector::Multi { css, .. } => {
                    debug!(" -> Selector type = Single/Multi: {}", css);
                    vec![(key.label(), css)]
                }
                FieldSelector::Metadata { selector } => {
                    debug!(" -> Selector type = Metadata, count={}", selector.len());
                    selector
                        .iter()
                        .map(|(_, sel_str)| (key.label(), *sel_str))
                        .collect()
                }
                FieldSelector::None => {
                    debug!(" -> Selector type = None, skipping");
                    vec![]
                }
            };

            for (label, sel_str) in selectors {
                debug!(
                    "Trying to highlight '{}' with selector '{}'",
                    label, sel_str
                );

                match parser.select(sel_str) {
                    Ok(nodes) => {
                        let mut found = false;
                        for node in nodes {
                            found = true;
                            debug!(" -> Match found for '{}'", sel_str);

                            let as_node = node.as_node();

                            if let Some(mut attrs) =
                                as_node.as_element().map(|el| el.attributes.borrow_mut())
                            {
                                let style = attrs.get("style").unwrap_or("");
                                debug!("    Existing style: '{}'", style);

                                let new_style = format!(
                                    "{}; background-color: yellow; outline: 1px solid red;",
                                    style
                                );
                                attrs.insert("style", new_style.clone());
                                debug!("    New style applied: '{}'", new_style);

                                let badge_html = format!(
                                    r#"<span style="background:red;color:white;font-size:10px;margin-left:4px;padding:1px 3px;border-radius:3px;">{}</span>"#,
                                    label
                                );
                                debug!("    Inserting badge for '{}'", label);
                                let badge_node = parse_html().one(badge_html.as_str());
                                as_node.append(badge_node);
                            } else {
                                warn!("    Node matched but is not an element");
                            }
                        }
                        if !found {
                            warn!(" -> No nodes matched for '{}'", sel_str);
                        }
                    }
                    Err(e) => {
                        warn!(" -> Invalid selector '{}': {:?}", sel_str, e);
                    }
                }
            }
        }

        debug!("Highlighting finished, serializing DOM...");
        let mut out = Vec::new();
        parser.serialize(&mut out).ok()?;
        Some(String::from_utf8(out).ok()?)
    }
}
