use std::fs::File;
use std::time::Instant;

use apache_avro::{Schema, to_avro_datum, to_value};
use rdkafka::ClientConfig;
use rdkafka::producer::{FutureProducer, FutureRecord};
use std::error::Error;
use tracing::{debug, error, info, warn};

use crate::metrics;
use crate::models::Article;
use crate::models::market_data::MarketData;

pub struct KafkaProducer {
    producer: FutureProducer,
    topic: String,
    schema: Schema,
    schema_id: Option<i32>,
    use_schema_registry: bool,
    max_retry_attempts: u32,
    initial_retry_delay_ms: u64,
}

impl KafkaProducer {
    /// Creates a new KafkaProducer.
    ///
    /// # Parameters
    /// * `brokers`: Kafka bootstrap servers, e.g., "localhost:9092".
    /// * `topic`: The Kafka topic to which messages will be sent.
    /// * `schema_path`: Path to the Avro schema file (`.avsc`) used for serializing messages.
    /// * `use_schema_registry`: If true, fetch schema from Schema Registry; otherwise use local file.
    /// * `schema_registry_url`: URL of the Schema Registry (e.g., "http://localhost:8082").
    ///
    /// # Returns
    /// * `Ok(KafkaProducer)` if the producer and schema were created successfully.
    /// * `Err` if opening the schema file or fetching from registry fails.
    pub fn new(
        brokers: &str,
        topic: &str,
        schema_path: &str,
        use_schema_registry: bool,
        schema_registry_url: &str,
        max_retry_attempts: u32,
        initial_retry_delay_ms: u64,
        batch_size: u32,
        linger_ms: u32,
        compression_type: &str,
    ) -> Result<Self, Box<dyn Error>> {
        info!(
            "🚀 Initializing Kafka producer with batching: batch_size={}KB, linger={}ms, compression={}",
            batch_size / 1024,
            linger_ms,
            compression_type
        );

        let producer: FutureProducer = ClientConfig::new()
            .set("bootstrap.servers", brokers)
            .set("message.timeout.ms", "5000")
            .set("message.max.bytes", "20971520") // 20MB limit
            // Batching configuration for improved throughput
            .set("batch.size", batch_size.to_string())
            .set("linger.ms", linger_ms.to_string())
            .set("compression.type", compression_type)
            .set("acks", "1") // Only wait for leader acknowledgment (faster)
            .create()?;

        let (schema, schema_id) = if use_schema_registry {
            info!(
                "📡 Fetching schema from Schema Registry: {}",
                schema_registry_url
            );
            let (schema, id) = Self::fetch_schema_from_registry(schema_registry_url, topic)?;
            (schema, Some(id))
        } else {
            info!("📄 Loading schema from local file: {}", schema_path);
            let mut schema_file = File::open(schema_path)?;
            (Schema::parse_reader(&mut schema_file)?, None)
        };

        Ok(Self {
            producer,
            topic: topic.to_string(),
            schema,
            schema_id,
            use_schema_registry,
            max_retry_attempts,
            initial_retry_delay_ms,
        })
    }

    /// Fetches the latest schema for a subject from the Schema Registry.
    ///
    /// # Parameters
    /// * `registry_url`: Base URL of the Schema Registry (e.g., "http://localhost:8082").
    /// * `subject`: The subject name (typically the topic name with "-value" suffix).
    ///
    /// # Returns
    /// * `Ok((Schema, i32))` if the schema was successfully fetched and parsed, returns schema and schema_id.
    /// * `Err` if the HTTP request fails or schema parsing fails.
    fn fetch_schema_from_registry(
        registry_url: &str,
        subject: &str,
    ) -> Result<(Schema, i32), Box<dyn Error>> {
        // Schema Registry subject naming convention: <topic>-value
        let subject_name = format!("{}-value", subject);
        let url = format!("{}/subjects/{}/versions/latest", registry_url, subject_name);

        info!("🔍 Fetching schema from: {}", url);

        // Fetch the schema from Schema Registry
        let response = reqwest::blocking::get(&url)?;

        if !response.status().is_success() {
            return Err(format!(
                "Failed to fetch schema from registry: HTTP {}",
                response.status()
            )
            .into());
        }

        // Parse JSON response
        let json: serde_json::Value = response.json()?;
        let schema_str = json["schema"]
            .as_str()
            .ok_or("Schema field not found in response")?;
        
        let schema_id = json["id"]
            .as_i64()
            .ok_or("Schema ID not found in response")? as i32;

        // Parse the Avro schema
        let schema = Schema::parse_str(schema_str)?;
        info!("✅ Schema fetched successfully from registry (ID: {})", schema_id);

        Ok((schema, schema_id))
    }

    pub async fn send_article(&self, value: &Article) -> Result<(), Box<dyn Error>> {
        let send_start = Instant::now();
        let source = value.source.to_string();

        let avro_value = to_value(value)?;
        let mut avro_bytes = to_avro_datum(&self.schema, avro_value)?;

        // If using Schema Registry, prepend magic byte (0x00) + schema_id (4 bytes, big-endian)
        let payload = if self.use_schema_registry {
            if let Some(schema_id) = self.schema_id {
                let mut confluent_payload = Vec::with_capacity(5 + avro_bytes.len());
                confluent_payload.push(0x00); // Magic byte
                confluent_payload.extend_from_slice(&schema_id.to_be_bytes()); // Schema ID (4 bytes, big-endian)
                confluent_payload.append(&mut avro_bytes);
                confluent_payload
            } else {
                return Err("Schema Registry enabled but no schema_id available".into());
            }
        } else {
            avro_bytes
        };

        let message_size = payload.len();

        // Check message size and warn if too large
        const MAX_MESSAGE_SIZE: usize = 20_000_000; // 20MB
        if message_size > MAX_MESSAGE_SIZE {
            error!(
                "❌ Message too large for Kafka! Article: {} - Size: {} bytes ({:.2} MB) - MAX: {} bytes ({} MB)",
                value.url,
                message_size,
                message_size as f64 / 1_000_000.0,
                MAX_MESSAGE_SIZE,
                MAX_MESSAGE_SIZE / 1_000_000
            );
            return Err(format!(
                "Message size {} bytes exceeds maximum allowed size of {} bytes",
                message_size, MAX_MESSAGE_SIZE
            )
            .into());
        }

        if message_size > 1_000_000 {
            // 1MB
            warn!(
                "⚠️  Large message detected! Article: {} - Size: {} bytes ({:.2} MB)",
                value.url,
                message_size,
                message_size as f64 / 1_000_000.0
            );
        }

        // Record message size metric
        metrics::record_kafka_message_size(&source, message_size);

        let key = blake3::hash(value.url.as_bytes()).to_hex().to_string();

        debug!(
            "Sending article to Kafka: [{}] {} (size: {} bytes)",
            key, value.url, message_size
        );

        // Implement manual retry with exponential backoff
        let mut attempt = 0;
        let mut delay_ms = self.initial_retry_delay_ms;
        let mut result = Err("No attempts made".to_string());

        while attempt < self.max_retry_attempts {
            attempt += 1;

            let record = FutureRecord::to(&self.topic).key(&key).payload(&payload);

            match self
                .producer
                .send(record, std::time::Duration::from_secs(0))
                .await
            {
                Ok(_) => {
                    if attempt > 1 {
                        info!("✅ Kafka send succeeded after {} attempts", attempt);
                    }
                    result = Ok(());
                    break;
                }
                Err((e, _msg)) => {
                    // Check if error is retryable
                    let is_retryable = match &e {
                        rdkafka::error::KafkaError::MessageProduction(msg_err) => {
                            let err_str = msg_err.to_string();
                            // Don't retry on non-retryable errors
                            if err_str.contains("MessageSizeTooLarge") {
                                error!(
                                    "Kafka message too large! Key: [{}], Size: {} bytes",
                                    key, message_size
                                );
                                false
                            } else if err_str.contains("InvalidConfig")
                                || err_str.contains("InvalidArg")
                            {
                                false
                            } else {
                                // Network errors, broker unavailable, etc. are retryable
                                true
                            }
                        }
                        _ => true, // Retry other errors
                    };

                    if !is_retryable {
                        error!("❌ Kafka send failed with non-retryable error: {:?}", e);
                        result = Err(format!("{:?}", e));
                        break;
                    }

                    if attempt >= self.max_retry_attempts {
                        error!("❌ Kafka send failed after {} attempts: {:?}", attempt, e);
                        result = Err(format!("{:?}", e));
                        break;
                    }

                    warn!(
                        "⚠️ Kafka send failed (attempt {}/{}): {:?}, retrying in {}ms...",
                        attempt, self.max_retry_attempts, e, delay_ms
                    );
                    metrics::increment_kafka_retry(&source);

                    // Exponential backoff
                    tokio::time::sleep(std::time::Duration::from_millis(delay_ms)).await;
                    delay_ms = (delay_ms * 2).min(30000); // Cap at 30 seconds
                }
            }
        }

        // Record send duration
        let send_duration = send_start.elapsed();
        metrics::record_kafka_send_duration(&source, send_duration.as_secs_f64());

        match result {
            Ok(_) => {
                // Update health status on success
                metrics::set_health_status("kafka", true);
                Ok(())
            }
            Err(err_msg) => {
                // Update health status on failure
                metrics::set_health_status("kafka", false);
                Err(Box::new(std::io::Error::new(
                    std::io::ErrorKind::Other,
                    format!("Kafka send failed: {}", err_msg),
                )))
            }
        }
    }

    /// Sends `MarketData` to Kafka asynchronously with retry logic.
    ///
    /// The market data is serialized into Avro binary format according to the schema.
    /// The key for partitioning is the cryptocurrency symbol.
    ///
    /// # Parameters
    /// * `value` - A reference to the `MarketData` to send.
    ///
    /// # Returns
    /// * `Ok(())` if the message was successfully serialized and sent to Kafka.
    /// * `Err(Box<dyn Error>)` if serialization fails or sending fails after all retries.
    pub async fn send_market_data(&self, value: &MarketData) -> Result<(), Box<dyn Error>> {
        let send_start = Instant::now();
        let symbol = value.symbol.clone();

        // Convert to Avro-compatible structure
        let avro_data = value.to_avro();
        let avro_value = to_value(&avro_data)?;
        let mut avro_bytes = to_avro_datum(&self.schema, avro_value)?;

        // If using Schema Registry, prepend magic byte (0x00) + schema_id (4 bytes, big-endian)
        let payload = if self.use_schema_registry {
            if let Some(schema_id) = self.schema_id {
                let mut confluent_payload = Vec::with_capacity(5 + avro_bytes.len());
                confluent_payload.push(0x00); // Magic byte
                confluent_payload.extend_from_slice(&schema_id.to_be_bytes()); // Schema ID (4 bytes, big-endian)
                confluent_payload.append(&mut avro_bytes);
                confluent_payload
            } else {
                return Err("Schema Registry enabled but no schema_id available".into());
            }
        } else {
            avro_bytes
        };

        let message_size = payload.len();

        // Record message size metric
        metrics::record_kafka_message_size(&symbol, message_size);

        // Use symbol as key for partitioning
        let key = value.symbol.clone();

        debug!(
            "Sending market data to Kafka: [{}] interval: {} (size: {} bytes)",
            key, value.interval, message_size
        );

        // Implement manual retry with exponential backoff
        let mut attempt = 0;
        let mut delay_ms = self.initial_retry_delay_ms;
        let mut result = Err("No attempts made".to_string());

        while attempt < self.max_retry_attempts {
            attempt += 1;

            let record = FutureRecord::to(&self.topic).key(&key).payload(&payload);

            match self
                .producer
                .send(record, std::time::Duration::from_secs(0))
                .await
            {
                Ok(_) => {
                    if attempt > 1 {
                        info!("✅ Kafka send succeeded after {} attempts", attempt);
                    }
                    result = Ok(());
                    break;
                }
                Err((e, _msg)) => {
                    // Check if error is retryable
                    let is_retryable = match &e {
                        rdkafka::error::KafkaError::MessageProduction(msg_err) => {
                            let err_str = msg_err.to_string();
                            if err_str.contains("MessageSizeTooLarge")
                                || err_str.contains("InvalidConfig")
                                || err_str.contains("InvalidArg")
                            {
                                false
                            } else {
                                true
                            }
                        }
                        _ => true,
                    };

                    if !is_retryable {
                        error!("❌ Kafka send failed with non-retryable error: {:?}", e);
                        result = Err(format!("{:?}", e));
                        break;
                    }

                    if attempt >= self.max_retry_attempts {
                        error!("❌ Kafka send failed after {} attempts: {:?}", attempt, e);
                        result = Err(format!("{:?}", e));
                        break;
                    }

                    warn!(
                        "⚠️ Kafka send failed (attempt {}/{}): {:?}, retrying in {}ms...",
                        attempt, self.max_retry_attempts, e, delay_ms
                    );
                    metrics::increment_kafka_retry(&symbol);

                    tokio::time::sleep(std::time::Duration::from_millis(delay_ms)).await;
                    delay_ms = (delay_ms * 2).min(30000);
                }
            }
        }

        // Record send duration
        let send_duration = send_start.elapsed();
        metrics::record_kafka_send_duration(&symbol, send_duration.as_secs_f64());

        match result {
            Ok(_) => {
                metrics::set_health_status("kafka", true);
                Ok(())
            }
            Err(err_msg) => {
                metrics::set_health_status("kafka", false);
                Err(Box::new(std::io::Error::new(
                    std::io::ErrorKind::Other,
                    format!("Kafka send failed: {}", err_msg),
                )))
            }
        }
    }
}
