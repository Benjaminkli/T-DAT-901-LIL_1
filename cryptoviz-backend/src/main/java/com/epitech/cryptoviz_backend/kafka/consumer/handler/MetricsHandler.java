package com.epitech.cryptoviz_backend.kafka.consumer.handler;

import com.epitech.cryptoviz_backend.document.bo.MetricsBo;
import com.epitech.cryptoviz_backend.service.MetricsService;
import com.epitech.cryptoviz_backend.service.event.WebSocketEventPublisher;
import com.google.common.util.concurrent.RateLimiter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MetricsHandler {

    private final MetricsService metricsService;
    private final WebSocketEventPublisher webSocketEventPublisher;
    private final RateLimiter rateLimiter = RateLimiter.create(2.0);

    public void updateMetrics() {
        if (!rateLimiter.tryAcquire()) {
            return;
        }

        MetricsBo metricsBo = metricsService.calculateMetrics();

        webSocketEventPublisher.publishMetrics(metricsBo);
    }

}