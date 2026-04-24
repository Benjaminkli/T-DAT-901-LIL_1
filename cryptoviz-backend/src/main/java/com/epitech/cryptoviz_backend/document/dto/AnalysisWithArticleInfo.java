package com.epitech.cryptoviz_backend.document.dto;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalysisWithArticleInfo {
    private String analysisId;
    private String articleId;
    private Long timestamp;
    private SentimentResult sentiment;
}

