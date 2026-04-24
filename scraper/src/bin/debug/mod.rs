pub mod error_analyzer;
pub mod handlers;
pub mod types;
pub mod websocket;

pub use error_analyzer::analyze_error;
pub use handlers::{handle_index, handle_raw, handle_scraper};
pub use types::{DashboardState, ScraperData, ScraperMap, ScraperStatus};
pub use websocket::handle_websocket;
