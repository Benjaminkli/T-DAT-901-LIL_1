package com.epitech.cryptoviz_backend.document.dto;

import lombok.Data;

@Data
public class ArticleMetricsAggreationResult {
    private Long totalArticles;
    private Long lastHourArticles;
}
