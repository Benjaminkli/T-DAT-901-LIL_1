use tokio_tungstenite::{connect_async, tungstenite::Message};
use futures::StreamExt;
use std::sync::Arc;
use backoff::{ExponentialBackoff, backoff::Backoff};
use tracing::{info, warn, error, debug};
use phf::phf_map;

use crate::{
    models::market_data::{BinanceKlineMessage, MarketData},
    kafka::KafkaProducer,
    metrics,
};

// Mapping des symboles Binance vers les noms personnalisés (compile-time perfect hash)
static SYMBOL_MAPPING: phf::Map<&'static str, &'static str> = phf_map! {
    "BTCUSDT" => "Bitcoin",
    "ETHUSDT" => "Ethereum",
    "BNBUSDT" => "Binance Coin",
    "SOLUSDT" => "Solana",
    "ADAUSDT" => "Cardano",
    "DOGEUSDT" => "Dogecoin",
    "XRPUSDT" => "Ripple",
    "LTCUSDT" => "Litecoin",
    "TRXUSDT" => "Tron",
    "MATICUSDT" => "Polygon",
    "LINKUSDT" => "Chainlink",
    "AVAXUSDT" => "Avalanche",
    "DOTUSDT" => "Polkadot",
    "UNIUSDT" => "Uniswap",
    "XLMUSDT" => "Stellar",
    "ATOMUSDT" => "Cosmos",
    "FILUSDT" => "Filecoin",
    "VETUSDT" => "VeChain",
    "SHIBUSDT" => "Shiba Inu",
    "ARBUSDT" => "Arbitrum",
    "OPUSDT" => "Optimism",
    "XMRUSDT" => "Monero",
    "STXUSDT" => "Stacks",
    "ALGOUSDT" => "Algorand",
};

// Liste des symboles Binance à suivre
const BINANCE_SYMBOLS: &[&str] = &[
    "BTCUSDT",
    "ETHUSDT",
    "BNBUSDT",
    "SOLUSDT",
    "ADAUSDT",
    "DOGEUSDT",
    "XRPUSDT",
    "LTCUSDT",
    "TRXUSDT",
    "MATICUSDT",
    "LINKUSDT",
    "AVAXUSDT",
    "DOTUSDT",
    "UNIUSDT",
    "XLMUSDT",
    "ATOMUSDT",
    "FILUSDT",
    "VETUSDT",
    "SHIBUSDT",
    "ARBUSDT",
    "OPUSDT",
    "XMRUSDT",
    "STXUSDT",
    "ALGOUSDT",
];

pub struct BinanceWebSocketService {
    websocket_url: String,
    kafka_producer: Arc<KafkaProducer>,
}

impl BinanceWebSocketService {
    pub fn new(
        websocket_url: String,
        kafka_producer: Arc<KafkaProducer>,
    ) -> Self {
        Self {
            websocket_url,
            kafka_producer,
        }
    }

    /// Boucle principale - tourne indéfiniment avec reconnexion
    pub async fn run(&self) {
        info!("🚀 Starting Binance WebSocket service for symbols: {:?}", BINANCE_SYMBOLS);

        loop {
            match self.connect_and_listen().await {
                Ok(_) => {
                    warn!("WebSocket connection closed normally, reconnecting...");
                }
                Err(e) => {
                    error!("WebSocket error: {}, reconnecting...", e);
                    metrics::increment_binance_errors();
                }
            }

            // Exponential backoff avant reconnexion
            let mut backoff = ExponentialBackoff {
                initial_interval: std::time::Duration::from_secs(1),
                max_interval: std::time::Duration::from_secs(60),
                max_elapsed_time: None, // Infinite retries
                multiplier: 2.0,
                ..Default::default()
            };

            if let Some(delay) = backoff.next_backoff() {
                warn!("⏳ Waiting {:?} before reconnecting...", delay);
                tokio::time::sleep(delay).await;
            }

            metrics::increment_binance_reconnections();
        }
    }

    /// Connexion WebSocket et écoute
    async fn connect_and_listen(&self) -> Result<(), String> {
        // URL combinée : btcusdt@kline_1m/ethusdt@kline_1m/...
        let stream_params = self.build_stream_params();
        let url = format!("{}/stream?streams={}", self.websocket_url, stream_params);

        info!("🔌 Connecting to Binance WebSocket: {}", url);

        let (ws_stream, _) = connect_async(&url).await.map_err(|e| e.to_string())?;
        info!("✅ Connected to Binance WebSocket");
        metrics::set_binance_connection_status(true);

        let (_write, mut read) = ws_stream.split();

        // Écoute des messages
        while let Some(message) = read.next().await {
            match message {
                Ok(Message::Text(text)) => {
                    info!("📨 Received WebSocket message from Binance (length: {} bytes)", text.len());
                    self.handle_message(&text).await;
                }
                Ok(Message::Ping(_)) => {
                    info!("🏓 Received ping from Binance (auto-pong by tungstenite)");
                }
                Ok(Message::Close(frame)) => {
                    warn!("WebSocket closed: {:?}", frame);
                    metrics::set_binance_connection_status(false);
                    break;
                }
                Err(e) => {
                    error!("WebSocket error: {}", e);
                    metrics::set_binance_connection_status(false);
                    return Err(e.to_string());
                }
                _ => {
                    info!("📩 Received other WebSocket message type");
                }
            }
        }

        metrics::set_binance_connection_status(false);
        Ok(())
    }

    /// Construit les paramètres de stream combinés
    fn build_stream_params(&self) -> String {
        BINANCE_SYMBOLS
            .iter()
            .map(|symbol| format!("{}@kline_1m", symbol.to_lowercase()))
            .collect::<Vec<_>>()
            .join("/")
    }

    /// Traitement d'un message WebSocket
    async fn handle_message(&self, text: &str) {
        info!("🔍 [TRACE] Starting to handle message");
        debug!("📩 Raw message content: {}", text);

        // Parse JSON (format combined stream)
        info!("🔍 [TRACE] Attempting to parse JSON");
        let parsed: Result<serde_json::Value, _> = serde_json::from_str(text);

        match parsed {
            Ok(json) => {
                info!("🔍 [TRACE] JSON parsed successfully");

                // Combined streams ont un champ "data"
                let data = if json.get("data").is_some() {
                    info!("🔍 [TRACE] Found 'data' field in combined stream format");
                    &json["data"]
                } else {
                    info!("🔍 [TRACE] No 'data' field, using root JSON");
                    &json
                };

                // Parse kline message
                info!("🔍 [TRACE] Attempting to parse kline message");
                match serde_json::from_value::<BinanceKlineMessage>(data.clone()) {
                    Ok(kline_msg) => {
                        info!("🔍 [TRACE] Kline message parsed: symbol={}, is_closed={}",
                              kline_msg.symbol, kline_msg.kline.is_closed);

                        // Uniquement les klines fermées
                        if kline_msg.kline.is_closed {
                            info!("✅ Processing CLOSED kline for {} at price {}",
                                  kline_msg.symbol, kline_msg.kline.close);
                            self.store_market_data(kline_msg).await;
                        } else {
                            info!("⏭️ Skipping INCOMPLETE kline for {} (current price: {})",
                                  kline_msg.symbol, kline_msg.kline.close);
                        }
                    }
                    Err(e) => {
                        warn!("⚠️ Failed to parse kline message: {}", e);
                        warn!("🔍 [DEBUG] Data that failed to parse: {:?}", data);
                    }
                }
            }
            Err(e) => {
                warn!("⚠️ Failed to parse JSON: {}", e);
                warn!("🔍 [DEBUG] Raw text that failed: {}", text);
            }
        }
    }

    /// Sends market data to Kafka (backend consumer handles storage)
    async fn store_market_data(&self, msg: BinanceKlineMessage) {
        let binance_symbol = msg.symbol.clone();
        info!("🔍 Processing market data for Binance symbol: {}", binance_symbol);

        // Mapper le symbole Binance vers le nom personnalisé
        let custom_name = SYMBOL_MAPPING
            .get(binance_symbol.as_str())
            .copied()
            .unwrap_or_else(|| {
                warn!("⚠️ No mapping found for symbol {}, using original", binance_symbol);
                binance_symbol.as_str()
            });

        info!("🔍 Mapped {} -> {}", binance_symbol, custom_name);

        match MarketData::from_binance_kline(msg, custom_name.to_string()) {
            Ok(market_data) => {
                info!("🔍 Successfully converted kline to MarketData for {}", custom_name);

                // Send to Kafka (backend will handle storage)
                info!("📤 Sending market data for {} to Kafka topic", custom_name);
                match self.kafka_producer.send_market_data(&market_data).await {
                    Ok(_) => {
                        info!("✅ Successfully sent market data for {} to Kafka", custom_name);
                        metrics::increment_market_data_stored(custom_name);
                    }
                    Err(e) => {
                        error!("❌ Failed to send market data to Kafka for {}: {}", custom_name, e);
                        metrics::increment_market_data_errors(custom_name);
                    }
                }
            }
            Err(e) => {
                error!("❌ Failed to convert Binance kline: {}", e);
                error!("🔍 [DEBUG] Conversion error details: {:?}", e);
                metrics::increment_market_data_errors(custom_name);
            }
        }
    }
}
