use serde::{Deserialize, Serialize};
use std::collections::HashMap;

use crate::models::source::Source;

#[derive(Debug, Serialize, Deserialize)]
pub struct Article {
    pub article_id: String,
    pub source: Source,
    pub canonical_url: String,
    pub url: String,
    pub title: String,
    pub summary: String,
    pub content: String,
    pub authors: Vec<String>,
    pub categories: Vec<String>,
    pub tags: Vec<String>,
    pub tickers: Vec<String>,
    pub images: Vec<String>,
    pub published_at: Option<i64>,
    pub fetched_at: i64,
    pub content_hash: String,
    pub metadata: Option<HashMap<String, String>>,
}
