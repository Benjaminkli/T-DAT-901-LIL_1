package com.epitech.cryptoviz_backend.document.bo;

import java.util.List;

public record MetricsBo(long totalArticles,
                        long articlesLastHour,
                        long nbOfArticlesAnalysed,
                        long nbOfArticlesAnalysedLastHour,
                        long totalPositiveArticles,
                        long totalNegativeArticles,
                        long totalNeutralArticles,
                        long totalHighUrgencyArticles,
                        long totalMediumUrgencyArticles,
                        long totalLowUrgencyArticles,
                        double avgRiskScore,
                        long totalCryptos,
                        List<String> topCryptos,
                        double polarityNegativeScore,
                        double polarityPositiveScore
) {
}
