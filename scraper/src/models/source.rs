use phf::phf_map;
use serde::{Deserialize, Serialize};
use std::fmt;

static SOURCE_URLS: phf::Map<&'static str, &'static str> = phf_map! {
    "CoinTelegraph" => "https://cointelegraph.com/category/latest-news",
    "CoinDesk" => "https://www.coindesk.com/markets",
    "BitcoinMagazine" => "https://bitcoinmagazine.com/articles",
    "CryptoSlate" => "https://cryptoslate.com/news",
    "TheBlock" => "https://www.theblock.co/category/markets",
    "NewsBTC" => "https://www.newsbtc.com",
    "Decrypt" => "https://decrypt.co/news/markets",
};

static SOURCE_NAMES: phf::Map<&'static str, &'static str> = phf_map! {
    "CoinTelegraph" => "COIN_TELEGRAPH",
    "CoinDesk" => "COIN_DESK",
    "BitcoinMagazine" => "BITCOIN_MAGAZINE",
    "CryptoSlate" => "CRYPTO_SLATE",
    "TheBlock" => "THE_BLOCK",
    "NewsBTC" => "NEWS_BTC",
    "Decrypt" => "DECRYPT",
};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Source {
    CoinTelegraph,
    CoinDesk,
    BitcoinMagazine,
    CryptoSlate,
    TheBlock,
    NewsBTC,
    Decrypt,
}

impl Source {
    fn key(&self) -> &'static str {
        match self {
            Source::CoinTelegraph => "CoinTelegraph",
            Source::CoinDesk => "CoinDesk",
            Source::BitcoinMagazine => "BitcoinMagazine",
            Source::CryptoSlate => "CryptoSlate",
            Source::TheBlock => "TheBlock",
            Source::NewsBTC => "NewsBTC",
            Source::Decrypt => "Decrypt",
        }
    }

    pub fn get_url(&self) -> &'static str {
        SOURCE_URLS.get(self.key()).unwrap_or(&"")
    }
}

impl fmt::Display for Source {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let name = SOURCE_NAMES.get(self.key()).unwrap_or(&"UNKNOWN");
        write!(f, "{name}")
    }
}
