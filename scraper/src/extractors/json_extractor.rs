use std::collections::HashMap;

use serde_json::Value;

use crate::extractors::DataExtractor;
#[cfg(debug_assertions)]
use crate::fields::{FieldKey, FieldSelector};

#[derive(Clone)]
pub struct JsonExtractor {
    json: Value,
}

impl JsonExtractor {
    pub fn new(data: String) -> Self {
        let json: Value = serde_json::from_str(&data).unwrap_or(Value::Null);
        JsonExtractor { json }
    }
}

impl DataExtractor for JsonExtractor {
    fn get_text(&self, selector: &str) -> Option<String> {
        self.json
            .pointer(selector)
            .and_then(|v| v.as_str().map(|s| s.to_string()))
    }

    fn get_all_texts(&self, selector: &str) -> Vec<String> {
        match self.json.pointer(selector) {
            Some(Value::Array(arr)) => arr
                .iter()
                .filter_map(|v| v.as_str().map(|s| s.to_string()))
                .collect(),
            Some(Value::String(s)) => vec![s.clone()],
            _ => vec![],
        }
    }

    fn get_attr(&self, selector: &str, attr: &str) -> Option<String> {
        self.json.pointer(selector).and_then(|v| {
            if let Value::Object(map) = v {
                map.get(attr)
                    .and_then(|x| x.as_str().map(|s| s.to_string()))
            } else {
                None
            }
        })
    }

    fn get_all_attrs(&self, selector: &str, attr: &str) -> Vec<String> {
        self.json.pointer(selector).map_or(vec![], |v| {
            if let Value::Array(arr) = v {
                arr.iter()
                    .filter_map(|item| {
                        if let Value::Object(map) = item {
                            map.get(attr)
                                .and_then(|x| x.as_str().map(|s| s.to_string()))
                        } else {
                            None
                        }
                    })
                    .collect()
            } else {
                vec![]
            }
        })
    }

    fn get_metadata(&self, selector: &[(&str, &str)]) -> HashMap<String, String> {
        let mut metadata = HashMap::new();
        for (name, alias) in selector {
            if let Some(value) = self.json.pointer(name).and_then(|v| v.as_str()) {
                metadata.insert(alias.to_string(), value.to_string());
            }
        }
        metadata
    }

    #[cfg(debug_assertions)]
    fn highlight(&self, fields: Vec<(FieldKey, FieldSelector)>) -> Option<String> {
        use std::fs;

        use crate::extractors::ExtractorType;

        let mut template = fs::read_to_string("templates/json_debug_template.html")
            .expect("Failed to read template file");

        let mut full_json = serde_json::Map::new();

        let extractor = ExtractorType::Json(self.clone());

        for (key, selector) in &fields {
            use crate::fields::FieldValue;

            let value = match selector {
                FieldSelector::Single { .. }
                | FieldSelector::Multi { .. }
                | FieldSelector::Metadata { .. } => selector.get_value(&extractor.clone()),
                FieldSelector::None => FieldValue::None,
            };

            full_json.insert(
                key.label().to_string(),
                serde_json::to_value(value).unwrap(),
            );
        }

        let mut json_str = serde_json::to_string_pretty(&full_json).unwrap();

        for (key, _) in &fields {
            let pattern = format!("\"{}\":", key.label());
            let replacement = format!(
                "<span class=\"highlight\"><span class=\"label\">{}</span>:</span>",
                key.label()
            );
            json_str = json_str.replace(&pattern, &replacement);
        }

        template = template.replace("{{json_content}}", &json_str);

        Some(template)
    }
}
