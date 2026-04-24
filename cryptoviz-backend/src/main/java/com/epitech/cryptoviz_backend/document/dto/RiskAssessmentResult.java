package com.epitech.cryptoviz_backend.document.dto;

import com.epitech.cryptoviz_backend.configuration.enums.UrgencyLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RiskAssessmentResult {
    private double riskScore; // Overall risk score (0-1)
    private UrgencyLevel urgencyLevel;
    private Map<String, Double> features; // Feature contributions to risk score
    private double confidence;
}
