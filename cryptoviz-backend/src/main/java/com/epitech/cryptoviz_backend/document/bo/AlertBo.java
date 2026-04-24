package com.epitech.cryptoviz_backend.document.bo;


import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;

import java.util.List;

public record AlertBo(
        String sourceAnalysisId,
        String sourceArticleId,
        List<String> cryptos,
        String message,
        Sentiment sentiment,
        Long timestamp
) {
}
