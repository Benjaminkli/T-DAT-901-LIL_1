package com.epitech.cryptoviz_backend.service.process.stubs.standford;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.configuration.enums.UrgencyLevel;
import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.RiskAssessmentResult;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;
import com.epitech.cryptoviz_backend.service.process.method.contrat.RiskAssessor;
import com.epitech.cryptoviz_backend.service.process.utils.RiskKeywordWeights;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Service
public class StandfordRiskAssessor implements RiskAssessor {

    @Override
    public RiskAssessmentResult assess(String text, CryptoEntityResult entities, SentimentResult sentiment) {
        if (text == null || text.isBlank()) {
            return emptyResult();
        }

        Map<String, Double> features = new HashMap<>();
        double score = 0.0;

        String lower = text.toLowerCase();

        score += applyKeywordRisk(lower, features);
        score += applySentimentRisk(sentiment, features);
        score += applyEntityRisk(lower, entities, features);

        double finalScore = normalizeScore(score);
        UrgencyLevel urgency = determineUrgency(finalScore);
        double confidence = computeConfidence(features);

        return RiskAssessmentResult.builder()
                .riskScore(finalScore)
                .urgencyLevel(urgency)
                .features(features)
                .confidence(confidence)
                .build();
    }

    private double applyKeywordRisk(String text, Map<String, Double> features) {
        double score = 0.0;
        for (Map.Entry<String, Double> entry : RiskKeywordWeights.KEYWORDS.entrySet()) {
            if (text.contains(entry.getKey())) {
                score += entry.getValue();
                features.put("keyword:" + entry.getKey(), entry.getValue());
            }
        }
        return score;
    }

    private double applySentimentRisk(SentimentResult sentiment, Map<String, Double> features) {
        if (sentiment == null || sentiment.getSentiment() != Sentiment.NEGATIVE) {
            return 0.0;
        }
        double boost = 0.3 * sentiment.getConfidence();
        features.put("sentiment_boost", boost);
        return boost;
    }

    private double applyEntityRisk(String text, CryptoEntityResult entities, Map<String, Double> features) {
        if (entities == null || entities.getEntities() == null) {
            return 0.0;
        }
        double score = 0.0;
        for (String entity : entities.getEntities()) {
            if (text.contains(entity.toLowerCase())) {
                double entityWeight = 0.2;
                score += entityWeight;
                features.put("entity:" + entity, entityWeight);
            }
        }
        return score;
    }

    private double normalizeScore(double score) {
        return Math.min(1.0, score);
    }

    private UrgencyLevel determineUrgency(double score) {
        if (score > 0.7) return UrgencyLevel.CRITICAL;
        if (score > 0.5) return UrgencyLevel.HIGH;
        if (score > 0.3) return UrgencyLevel.MEDIUM;
        return UrgencyLevel.LOW;
    }

    private double computeConfidence(Map<String, Double> features) {
        if (features.isEmpty()) return 0.2;
        return Math.min(1.0, 0.5 + 0.1 * features.size());
    }

    private RiskAssessmentResult emptyResult() {
        return RiskAssessmentResult.builder()
                .riskScore(0.0)
                .urgencyLevel(UrgencyLevel.LOW)
                .features(Collections.emptyMap())
                .confidence(0.0)
                .build();
    }
}