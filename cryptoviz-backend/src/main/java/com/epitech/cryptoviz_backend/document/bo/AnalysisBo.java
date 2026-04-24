package com.epitech.cryptoviz_backend.document.bo;

import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;
import com.epitech.cryptoviz_backend.document.dto.RiskAssessmentResult;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;

public record AnalysisBo(
        String analysisId,
        String articleId,
        SentimentResult sentiment,
        CryptoEntityResult cryptos,
        MarketSignalResult signals,
        RiskAssessmentResult risk,
        Long timestamp
) { }
