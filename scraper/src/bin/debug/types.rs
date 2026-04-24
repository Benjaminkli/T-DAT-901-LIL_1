use std::sync::Arc;
use tokio::sync::RwLock;

#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum ScraperStatus {
    Fetching,
    Scraping,
    Ready,
    #[serde(rename = "error_fetching")]
    ErrorFetching,
    #[serde(rename = "error_parsing")]
    ErrorParsing,
}

#[derive(Clone, serde::Serialize)]
pub struct ScraperData {
    pub name: String,
    pub source_url: String,
    pub client_type: String,
    #[serde(skip)]
    pub html: String,
    pub json: serde_json::Value,
    pub status: ScraperStatus,
    pub fetch_time_ms: u128,
    pub parse_time_ms: u128,
    pub error_message: Option<String>,
}

pub type ScraperMap = Arc<RwLock<Vec<ScraperData>>>;

#[derive(Clone, serde::Serialize)]
pub struct DashboardState {
    pub scrapers: Vec<ScraperData>,
    pub scraping_in_progress: bool,
}
