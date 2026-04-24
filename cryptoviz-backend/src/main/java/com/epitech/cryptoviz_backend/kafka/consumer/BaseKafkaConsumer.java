package com.epitech.cryptoviz_backend.kafka.consumer;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.kafka.processor.AnalysisProcessor;
import com.epitech.cryptoviz_backend.kafka.processor.ArticleProcessor;
import com.epitech.cryptoviz_backend.service.AlertService;
import com.epitech.cryptoviz_backend.service.event.EventBus;
import cryptoviz.Article;
import io.micrometer.core.instrument.Metrics;
import io.micrometer.core.instrument.Timer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.Optional;

/**
 * Base class for Kafka consumers processing articles.
 * Provides common logic for single article and batch article processing.
 */
@Slf4j
@RequiredArgsConstructor
public abstract class BaseKafkaConsumer {

    protected final EventBus eventBus;
    protected final ArticleProcessor articleProcessor;
    protected final AnalysisProcessor analysisProcessor;
    protected final AlertService alertService;

    /**
     * Process a single article and send events
     */
    protected void processArticle(Article articleAvro) {
        Optional<ArticleDocument> articleOpt = articleProcessor.processArticle(articleAvro);

        if (articleOpt.isPresent()) {
            ArticleDocument article = articleOpt.get();
            Optional<AnalysisDocument> analysisOpt = analysisProcessor.analyzeArticle(article);
            if (analysisOpt.isPresent()) {
                AnalysisDocument analysis = analysisOpt.get();
                sendEvents(article, analysis);
                log.debug("Analysis completed for article: {}", articleAvro.getArticleId());
            }
        }
    }

    /**
     * Send events for processed article
     */
    protected void sendEvents(ArticleDocument articleDocument, AnalysisDocument analysis) {
        eventBus.publishArticleProcessed(articleDocument, analysis);
        eventBus.publishMetricsUpdate();
        alertService.createAndSendAlert(articleDocument, analysis);
    }

    /**
     * Create and record a timer for processing
     */
    protected void recordProcessingTime(String metricName, Runnable task) {
        Timer.Sample sample = Timer.start(Metrics.globalRegistry);
        try {
            task.run();
        } finally {
            sample.stop(Timer.builder(metricName).register(Metrics.globalRegistry));
        }
    }
}
