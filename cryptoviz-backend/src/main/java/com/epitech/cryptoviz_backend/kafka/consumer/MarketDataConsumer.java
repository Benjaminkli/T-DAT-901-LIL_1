package com.epitech.cryptoviz_backend.kafka.consumer;

import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import com.epitech.cryptoviz_backend.service.MarketDataService;
import com.epitech.cryptoviz_backend.service.event.WebSocketEventPublisher;
import cryptoviz.MarketData;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Metrics;
import io.micrometer.core.instrument.Timer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

import java.util.Date;

/**
 * Kafka consumer for processing market data (cryptocurrency prices).
 * Listens to the "market-data" topic and processes Binance kline data.
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class MarketDataConsumer {

    private final MarketDataService marketDataService;
    private final WebSocketEventPublisher webSocketEventPublisher;

    private final Counter marketDataProcessedCounter = Metrics.counter(
        "market.data.processed.total",
        "type", "market_data"
    );

    private final Counter marketDataErrorsCounter = Metrics.counter(
        "market.data.errors.total",
        "type", "market_data"
    );

    @KafkaListener(
        topics = "market-data",
        groupId = "cryptoviz",
        containerFactory = "marketDataKafkaListenerContainerFactory",
        autoStartup = "${spring.kafka.enable-consuming-market-data-topic}"
    )
    public void consume(MarketData marketDataAvro, Acknowledgment ack) {
        Timer.Sample sample = Timer.start(Metrics.globalRegistry);

        try {
            log.debug("Processing market data: {} {} - close price: ${}",
                marketDataAvro.getSymbol(),
                marketDataAvro.getInterval(),
                marketDataAvro.getClosePrice());

            MarketDataDocument document = convertToDocument(marketDataAvro);

            MarketDataDocument saved = marketDataService.save(document);

            webSocketEventPublisher.publishMarketData(saved);

            marketDataProcessedCounter.increment();

            log.debug("Market data processed and published: {} {}",
                marketDataAvro.getSymbol(),
                marketDataAvro.getInterval());

        } catch (Exception e) {
            marketDataErrorsCounter.increment();
            log.error("Failed to process market data: {} {}",
                marketDataAvro.getSymbol(),
                marketDataAvro.getInterval(),
                e);
        } finally {
            sample.stop(Timer.builder("market.data.processing.time")
                .tag("type", "market_data")
                .register(Metrics.globalRegistry));
            ack.acknowledge();
        }
    }

    private MarketDataDocument convertToDocument(MarketData avro) {
        return MarketDataDocument.builder()
            .symbol(avro.getSymbol().toString())
            .interval(avro.getInterval().toString())
            .openPrice(avro.getOpenPrice())
            .highPrice(avro.getHighPrice())
            .lowPrice(avro.getLowPrice())
            .closePrice(avro.getClosePrice())
            .volume(avro.getVolume())
            .quoteVolume(avro.getQuoteVolume())
            .timestamp(new Date(avro.getTimestamp()))
            .closeTime(new Date(avro.getCloseTime()))
            .createdAt(new Date())
            .isClosed(avro.getIsClosed())
            .build();
    }
}
