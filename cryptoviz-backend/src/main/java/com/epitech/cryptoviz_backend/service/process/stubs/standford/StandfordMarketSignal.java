package com.epitech.cryptoviz_backend.service.process.stubs.standford;

import com.epitech.cryptoviz_backend.configuration.enums.PriceSignal;
import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;
import com.epitech.cryptoviz_backend.document.dto.sub.MarketSignal;
import com.epitech.cryptoviz_backend.service.process.method.contrat.MarketSignalDetector;
import com.epitech.cryptoviz_backend.service.process.utils.MarketSignalPatterns;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;

@Service
public class StandfordMarketSignal implements MarketSignalDetector {

    @Override
    public MarketSignalResult detect(String text) {
        if (text == null || text.isBlank()) {
            return MarketSignalResult.builder()
                    .signals(new ArrayList<>())
                    .totalSignals(0)
                    .avgConfidence(0.0)
                    .build();
        }

        List<MarketSignal> signals = new ArrayList<>();

        signals.addAll(detectPriceTarget(text));
        signals.addAll(detectPercentageMove(text));
        signals.addAll(detectVolumeSpike(text));

        double avgConfidence = signals.isEmpty()
                ? 0.0
                : signals.stream().mapToDouble(MarketSignal::getConfidence).average().orElse(0.0);

        return MarketSignalResult.builder()
                .signals(signals)
                .totalSignals(signals.size())
                .avgConfidence(avgConfidence)
                .build();
    }

    private List<MarketSignal> detectPriceTarget(String text) {
        List<MarketSignal> signals = new ArrayList<>();
        Matcher matcher = MarketSignalPatterns.PRICE_TARGET.matcher(text);
        while (matcher.find()) {
            double confidence = calculatePriceTargetConfidence(matcher, text);
            signals.add(MarketSignal.builder()
                    .type(PriceSignal.PRICE_TARGET)
                    .value(matcher.group(1))
                    .confidence(confidence)
                    .position(matcher.start())
                    .build());
        }
        return signals;
    }

    private List<MarketSignal> detectPercentageMove(String text) {
        List<MarketSignal> signals = new ArrayList<>();
        Matcher matcher = MarketSignalPatterns.PERCENTAGE_MOVE.matcher(text);
        while (matcher.find()) {
            double confidence = calculatePercentageConfidence(matcher, text);
            signals.add(MarketSignal.builder()
                    .type(PriceSignal.PERCENTAGE_MOVE)
                    .value(matcher.group(1) + "%")
                    .confidence(confidence)
                    .position(matcher.start())
                    .build());
        }
        return signals;
    }

    private List<MarketSignal> detectVolumeSpike(String text) {
        List<MarketSignal> signals = new ArrayList<>();
        Matcher matcher = MarketSignalPatterns.VOLUME_SPIKE.matcher(text);
        while (matcher.find()) {
            double confidence = calculateVolumeConfidence(matcher, text);
            signals.add(MarketSignal.builder()
                    .type(PriceSignal.VOLUME_SPIKE)
                    .value(matcher.group())
                    .confidence(confidence)
                    .position(matcher.start())
                    .build());
        }
        return signals;
    }

    private double calculatePriceTargetConfidence(Matcher matcher, String text) {
        double baseConfidence = 0.6;

        String context = getContext(text, matcher.start(), 50);
        String lowerContext = context.toLowerCase();

        if (lowerContext.contains("target") || lowerContext.contains("objectif")) {
            baseConfidence += 0.2;
        }
        if (lowerContext.contains("analyst") || lowerContext.contains("analyste")) {
            baseConfidence += 0.15;
        }
        if (lowerContext.contains("forecast") || lowerContext.contains("prévision")) {
            baseConfidence += 0.1;
        }

        return Math.min(1.0, baseConfidence);
    }

    private double calculatePercentageConfidence(Matcher matcher, String text) {
        double baseConfidence = 0.5;

        try {
            double percentage = Double.parseDouble(matcher.group(1));

            if (percentage >= 5 && percentage <= 50) {
                baseConfidence += 0.3;
            } else if (percentage > 50 && percentage <= 100) {
                baseConfidence += 0.1;
            } else if (percentage > 100) {
                baseConfidence -= 0.1;
            }

            String context = getContext(text, matcher.start(), 30);
            String lowerContext = context.toLowerCase();

            if (lowerContext.contains("up") || lowerContext.contains("down") ||
                    lowerContext.contains("hausse") || lowerContext.contains("baisse")) {
                baseConfidence += 0.15;
            }
            if (lowerContext.contains("gain") || lowerContext.contains("loss") ||
                    lowerContext.contains("profit") || lowerContext.contains("perte")) {
                baseConfidence += 0.1;
            }

        } catch (NumberFormatException e) {
            baseConfidence = 0.3;
        }

        return Math.min(1.0, Math.max(0.1, baseConfidence));
    }

    private double calculateVolumeConfidence(Matcher matcher, String text) {
        double baseConfidence = 0.4;

        String context = getContext(text, matcher.start(), 40);
        String lowerContext = context.toLowerCase();

        if (lowerContext.contains("spike") || lowerContext.contains("surge") ||
                lowerContext.contains("pic") || lowerContext.contains("explosion")) {
            baseConfidence += 0.25;
        }
        if (lowerContext.contains("volume") || lowerContext.contains("trading")) {
            baseConfidence += 0.2;
        }
        if (lowerContext.contains("increase") || lowerContext.contains("augmentation")) {
            baseConfidence += 0.15;
        }

        return Math.min(1.0, baseConfidence);
    }

    private String getContext(String text, int position, int contextLength) {
        int start = Math.max(0, position - contextLength);
        int end = Math.min(text.length(), position + contextLength);
        return text.substring(start, end);
    }
}