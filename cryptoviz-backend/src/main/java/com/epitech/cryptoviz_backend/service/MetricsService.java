package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.document.bo.MetricsBo;
import com.epitech.cryptoviz_backend.document.dto.ArticleMetricsAggreationResult;
import com.epitech.cryptoviz_backend.document.dto.MetricsAggregationResult;
import com.epitech.cryptoviz_backend.repository.AnalysisRepositoryCustomImpl;
import com.epitech.cryptoviz_backend.repository.ArticleRepositoryCustomImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MetricsService {

    private final AnalysisRepositoryCustomImpl analysisService;
    private final ArticleRepositoryCustomImpl articleService;

    @Cacheable(
            cacheManager = "redisShortExpirationCacheManager",
            cacheNames = "dashboardMetrics",
            key = "'global'"
    )
    public MetricsBo calculateMetrics() {
        ArticleMetricsAggreationResult articleMetrics = articleService.calculateArticleMetrics();
        MetricsAggregationResult analysisMetrics = analysisService.calculateAllMetrics();

        return new MetricsBo(
            defaultLong(articleMetrics.getTotalArticles()),
            defaultLong(articleMetrics.getLastHourArticles()),
            defaultLong(analysisMetrics.getTotalAnalyses()),
            defaultLong(analysisMetrics.getLastHourAnalyses()),
            defaultLong(analysisMetrics.getPositiveCount()),
            defaultLong(analysisMetrics.getNegativeCount()),
            defaultLong(analysisMetrics.getNeutralCount()),
            defaultLong(analysisMetrics.getHighCriticalCount()),
            defaultLong(analysisMetrics.getMediumCount()),
            defaultLong(analysisMetrics.getLowCount()),
            defaultDouble(analysisMetrics.getAvgRiskScore()) * 100,
            defaultLong(analysisMetrics.getTotalCryptoMentions()),
            defaultList(analysisMetrics.getDistinctCryptos()),
            defaultDouble(analysisMetrics.getAvgPositivePolarity()),
            defaultDouble(analysisMetrics.getAvgNegativePolarity())
        );
    }

    private long defaultLong(Long value) {
        return value != null ? value : 0L;
    }

    private double defaultDouble(Double value) {
        return value != null ? value : 0.0;
    }

    private List<String> defaultList(List<String> value) {
        return value != null ? value : List.of();
    }
}