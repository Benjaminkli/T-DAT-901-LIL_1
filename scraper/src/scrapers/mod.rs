mod bitcoin_magazine;
mod coin_desk;
mod coin_telegraph;
mod crypto_slate;
mod decrypt;
mod news_btc;
mod scraper;
mod the_block;

pub use bitcoin_magazine::BitcoinMagazineScraper;
pub use coin_desk::CoinDeskScraper;
pub use coin_telegraph::CoinTelegraphScraper;
pub use crypto_slate::CryptoSlateScraper;
pub use decrypt::DecryptScraper;
pub use news_btc::NewsBTCScraper;
pub use scraper::*;
pub use the_block::TheBlockScraper;
