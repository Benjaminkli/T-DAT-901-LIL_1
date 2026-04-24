use crate::{
    extractors::{DataExtractor, ExtractorType},
    fields::FieldValue,
};

#[derive(Debug, Clone)]
pub enum SelectorKind {
    Text,
    Attribute(&'static str),
}

#[derive(Debug, Clone)]
pub enum FieldSelector {
    Single {
        css: &'static str,
        kind: SelectorKind,
        transform: Option<fn(FieldValue) -> FieldValue>,
    },
    Multi {
        css: &'static str,
        kind: SelectorKind,
        transform: Option<fn(FieldValue) -> FieldValue>,
    },
    Metadata {
        selector: Vec<(&'static str, &'static str)>,
    },
    None,
}

impl FieldSelector {
    pub fn get_value(&self, extractor: &ExtractorType) -> FieldValue {
        match self {
            FieldSelector::Single {
                css,
                kind,
                transform,
            } => {
                let value = match kind {
                    SelectorKind::Text => extractor
                        .get_text(css)
                        .map(FieldValue::Text)
                        .unwrap_or(FieldValue::None),
                    SelectorKind::Attribute(attr) => extractor
                        .get_attr(css, attr)
                        .map(FieldValue::Text)
                        .unwrap_or(FieldValue::None),
                };
                if let Some(f) = transform {
                    f(value)
                } else {
                    value
                }
            }

            FieldSelector::Multi {
                css,
                kind,
                transform,
            } => {
                let mut items = match kind {
                    SelectorKind::Text => extractor.get_all_texts(css),
                    SelectorKind::Attribute(attr) => extractor.get_all_attrs(css, attr),
                };

                let mut seen = std::collections::HashSet::new();
                items.retain(|item| seen.insert(item.clone()));

                let value = FieldValue::TextList(items);
                if let Some(f) = transform {
                    f(value)
                } else {
                    value
                }
            }

            FieldSelector::Metadata { selector } => {
                FieldValue::Metadata(extractor.get_metadata(selector).into_iter().collect())
            }

            FieldSelector::None => FieldValue::None,
        }
    }
}
