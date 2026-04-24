package com.epitech.cryptoviz_backend.kafka.consumer;

import com.epitech.cryptoviz_backend.kafka.processor.AnalysisProcessor;
import com.epitech.cryptoviz_backend.kafka.processor.ArticleProcessor;
import com.epitech.cryptoviz_backend.service.AlertService;
import com.epitech.cryptoviz_backend.service.event.EventBus;
import cryptoviz.Article;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

/**
 * Kafka consumer for processing single articles.
 * Listens to the "article" topic and processes one article at a time.
 */
@Component
@Slf4j
public class ArticleConsumer extends BaseKafkaConsumer {

    public ArticleConsumer(EventBus eventBus, ArticleProcessor articleProcessor,
                         AnalysisProcessor analysisProcessor, AlertService alertService) {
        super(eventBus, articleProcessor, analysisProcessor, alertService);
    }

    @KafkaListener(topics = "article", groupId = "cryptoviz", containerFactory = "kafkaListenerContainerFactory", autoStartup = "${spring.kafka.enable-consuming-article-topic}")
    public void consume(Article articleAvro, Acknowledgment ack) {
        log.debug("Processing article: {}", articleAvro.getArticleId());

        recordProcessingTime("article.processing.time", () -> {
            try {
                processArticle(articleAvro);
                log.debug("Article processed: {}", articleAvro.getArticleId());
            } catch (Exception e) {
                log.error("Failed to process article: {}", articleAvro.getArticleId(), e);
            } finally {
                ack.acknowledge();
            }
        });
    }
}