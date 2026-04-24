use serde::{Deserialize, Serialize};
use tracing::info;

// Message WebSocket Binance (format kline)
#[derive(Debug, Deserialize)]
pub struct BinanceKlineMessage {
    #[serde(rename = "e")]
    pub event_type: String, // "kline"

    #[serde(rename = "E")]
    pub event_time: i64,

    #[serde(rename = "s")]
    pub symbol: String,

    #[serde(rename = "k")]
    pub kline: KlineData,
}

#[derive(Debug, Deserialize)]
pub struct KlineData {
    #[serde(rename = "t")]
    pub start_time: i64, // Milliseconds

    #[serde(rename = "T")]
    pub close_time: i64,

    #[serde(rename = "s")]
    pub symbol: String,

    #[serde(rename = "i")]
    pub interval: String, // "1m"

    #[serde(rename = "o")]
    pub open: String, // Prix en string

    #[serde(rename = "h")]
    pub high: String,

    #[serde(rename = "l")]
    pub low: String,

    #[serde(rename = "c")]
    pub close: String,

    #[serde(rename = "v")]
    pub volume: String,

    #[serde(rename = "q")]
    pub quote_volume: String,

    #[serde(rename = "x")]
    pub is_closed: bool, // Kline fermée ?
}

// Internal market data structure (used for conversion before sending to Kafka)
#[derive(Debug, Serialize, Deserialize)]
pub struct MarketData {
    pub symbol: String,
    pub interval: String,
    pub open_price: f64,
    pub high_price: f64,
    pub low_price: f64,
    pub close_price: f64,
    pub volume: f64,
    pub quote_volume: f64,
    pub timestamp: i64,      // Kline start time in milliseconds
    pub close_time: i64,     // Close time in milliseconds
    pub is_closed: bool,
}

// Version Avro-compatible pour Kafka (utilise i64 pour les timestamps)
#[derive(Debug, Serialize, Deserialize)]
pub struct MarketDataAvro {
    pub symbol: String,
    pub interval: String,
    pub open_price: f64,
    pub high_price: f64,
    pub low_price: f64,
    pub close_price: f64,
    pub volume: f64,
    pub quote_volume: f64,
    pub timestamp: i64,               // Kline start time in milliseconds
    pub close_time: i64,              // Close time in milliseconds
    pub is_closed: bool,
}

impl MarketData {
    pub fn from_binance_kline(msg: BinanceKlineMessage, custom_symbol: String) -> Result<Self, String> {
        info!("🔍 [TRACE] Converting Binance kline to MarketData");
        info!("🔍 [TRACE] Binance symbol: {}, Custom symbol: {}, Interval: {}",
              msg.kline.symbol, custom_symbol, msg.kline.interval);
        info!("🔍 [TRACE] Prices - Open: {}, High: {}, Low: {}, Close: {}",
              msg.kline.open, msg.kline.high, msg.kline.low, msg.kline.close);

        let open_price = msg.kline.open.parse().map_err(|e| format!("Failed to parse open price: {}", e))?;
        let high_price = msg.kline.high.parse().map_err(|e| format!("Failed to parse high price: {}", e))?;
        let low_price = msg.kline.low.parse().map_err(|e| format!("Failed to parse low price: {}", e))?;
        let close_price = msg.kline.close.parse().map_err(|e| format!("Failed to parse close price: {}", e))?;
        let volume = msg.kline.volume.parse().map_err(|e| format!("Failed to parse volume: {}", e))?;
        let quote_volume = msg.kline.quote_volume.parse().map_err(|e| format!("Failed to parse quote volume: {}", e))?;

        info!("🔍 [TRACE] All prices parsed successfully");

        Ok(Self {
            symbol: custom_symbol,
            interval: msg.kline.interval,
            open_price,
            high_price,
            low_price,
            close_price,
            volume,
            quote_volume,
            timestamp: msg.kline.start_time,
            close_time: msg.kline.close_time,
            is_closed: msg.kline.is_closed,
        })
    }

    /// Convertit MarketData en MarketDataAvro pour Kafka
    pub fn to_avro(&self) -> MarketDataAvro {
        MarketDataAvro {
            symbol: self.symbol.clone(),
            interval: self.interval.clone(),
            open_price: self.open_price,
            high_price: self.high_price,
            low_price: self.low_price,
            close_price: self.close_price,
            volume: self.volume,
            quote_volume: self.quote_volume,
            timestamp: self.timestamp,
            close_time: self.close_time,
            is_closed: self.is_closed,
        }
    }
}
