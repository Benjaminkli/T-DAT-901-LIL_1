package com.epitech.cryptoviz_backend.service.process.method.contrat;

import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.RiskAssessmentResult;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;

public interface RiskAssessor {
    RiskAssessmentResult assess(String text, CryptoEntityResult entities, SentimentResult sentiment);
}
