package com.epitech.cryptoviz_backend.document.dto;

import lombok.Data;

import java.util.List;

@Data
public class MetricsAggregationResult {
    private Long totalAnalyses;
    private Long lastHourAnalyses;
    private Long positiveCount;
    private Long negativeCount;
    private Long neutralCount;
    private Long highCriticalCount;
    private Long mediumCount;
    private Long lowCount;
    private Double avgRiskScore;
    private Long totalCryptoMentions;
    private List<String> distinctCryptos;
    private Double avgPositivePolarity;
    private Double avgNegativePolarity;
}
