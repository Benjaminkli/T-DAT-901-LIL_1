package com.epitech.cryptoviz_backend.service.process.method.contrat;

import com.epitech.cryptoviz_backend.document.dto.SentimentResult;

public interface SentimentAnalysis {
    SentimentResult sentiment(String text);
}
