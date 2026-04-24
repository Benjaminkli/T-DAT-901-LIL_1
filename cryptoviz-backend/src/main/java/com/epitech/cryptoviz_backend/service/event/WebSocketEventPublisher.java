package com.epitech.cryptoviz_backend.service.event;

import com.epitech.cryptoviz_backend.document.AlertDocument;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import com.epitech.cryptoviz_backend.document.bo.AlertBo;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import com.epitech.cryptoviz_backend.document.bo.MetricsBo;
import com.epitech.cryptoviz_backend.service.cache.MarketDataCacheService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WebSocketEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;
    private final MarketDataCacheService marketDataCacheService;

    public void publishAlert(AlertBo alertBo) {
        messagingTemplate.convertAndSend("/topic/alerts", alertBo);
    }

    public void publishMetrics(MetricsBo metricsBo) {
        messagingTemplate.convertAndSend("/topic/metrics", metricsBo);
    }

    public void publishArticle(ArticleBo articleBo) {
        messagingTemplate.convertAndSend("/topic/new-article", articleBo);
    }

    public void publishMarketData(MarketDataDocument marketData) {
        marketDataCacheService.cacheLatestMarketData(marketData);
        messagingTemplate.convertAndSend("/topic/market-data", marketData);
    }

    public void publishAnalysis(AnalysisDocument analysis) {
        messagingTemplate.convertAndSend("/topic/analysis", analysis);
    }
}
