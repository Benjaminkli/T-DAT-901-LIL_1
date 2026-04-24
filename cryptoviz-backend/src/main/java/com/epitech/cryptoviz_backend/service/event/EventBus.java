package com.epitech.cryptoviz_backend.service.event;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.kafka.consumer.handler.ArticleHandler;
import com.epitech.cryptoviz_backend.kafka.consumer.handler.MetricsHandler;
import com.epitech.cryptoviz_backend.service.event.dto.ArticleProcessedEvent;
import com.epitech.cryptoviz_backend.service.event.dto.MetricsUpdateEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class EventBus {

    private final ApplicationEventPublisher publisher;
    private final MetricsHandler metricsHandler;
    private final ArticleHandler articleHandler;

    public void publishArticleProcessed(ArticleDocument articleDocument, AnalysisDocument analysisDocument) {
        publisher.publishEvent(new ArticleProcessedEvent(this, articleDocument, analysisDocument));
    }

    public void publishMetricsUpdate() {
        publisher.publishEvent(new MetricsUpdateEvent(this));
    }

    @EventListener
    public void handleArticleProcessed(ArticleProcessedEvent event) {
        articleHandler.newArticleHandler(event.getArticleDocument());
    }

    @EventListener
    public void handleMetricsUpdate(MetricsUpdateEvent unused) {
        metricsHandler.updateMetrics();
    }
}
