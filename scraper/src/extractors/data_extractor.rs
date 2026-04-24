use std::collections::HashMap;

use crate::extractors::{HtmlExtractor, JsonExtractor};
#[cfg(debug_assertions)]
use crate::fields::{FieldKey, FieldSelector};

#[derive(Clone)]
pub enum ExtractorType {
    Html(HtmlExtractor),
    Json(JsonExtractor),
}

pub trait DataExtractor {
    fn get_text(&self, selector: &str) -> Option<String>;
    fn get_all_texts(&self, selector: &str) -> Vec<String>;
    fn get_attr(&self, selector: &str, attr: &str) -> Option<String>;
    fn get_all_attrs(&self, selector: &str, attr: &str) -> Vec<String>;
    fn get_metadata(&self, selector: &[(&str, &str)]) -> HashMap<String, String>;
    #[cfg(debug_assertions)]
    fn highlight(
        &self,
        fields: Vec<(crate::fields::FieldKey, crate::fields::FieldSelector)>,
    ) -> Option<String>;
}

#[async_trait::async_trait]
impl DataExtractor for ExtractorType {
    fn get_text(&self, selector: &str) -> Option<String> {
        match self {
            ExtractorType::Html(extractor) => extractor.get_text(selector),
            ExtractorType::Json(extractor) => extractor.get_text(selector),
        }
    }
    fn get_all_texts(&self, selector: &str) -> Vec<String> {
        match self {
            ExtractorType::Html(extractor) => extractor.get_all_texts(selector),
            ExtractorType::Json(extractor) => extractor.get_all_texts(selector),
        }
    }
    fn get_attr(&self, selector: &str, attr: &str) -> Option<String> {
        match self {
            ExtractorType::Html(extractor) => extractor.get_attr(selector, attr),
            ExtractorType::Json(extractor) => extractor.get_attr(selector, attr),
        }
    }
    fn get_all_attrs(&self, selector: &str, attr: &str) -> Vec<String> {
        match self {
            ExtractorType::Html(extractor) => extractor.get_all_attrs(selector, attr),
            ExtractorType::Json(extractor) => extractor.get_all_attrs(selector, attr),
        }
    }
    fn get_metadata(&self, selector: &[(&str, &str)]) -> HashMap<String, String> {
        match self {
            ExtractorType::Html(extractor) => extractor.get_metadata(selector),
            ExtractorType::Json(extractor) => extractor.get_metadata(selector),
        }
    }
    #[cfg(debug_assertions)]
    fn highlight(&self, fields: Vec<(FieldKey, FieldSelector)>) -> Option<String> {
        match self {
            ExtractorType::Html(extractor) => extractor.highlight(fields),
            ExtractorType::Json(extractor) => extractor.highlight(fields),
        }
    }
}
