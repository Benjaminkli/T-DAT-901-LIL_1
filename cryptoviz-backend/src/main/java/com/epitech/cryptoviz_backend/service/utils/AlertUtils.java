package com.epitech.cryptoviz_backend.service.utils;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;

public class AlertUtils {

    public static String generateAlertMessage(AnalysisDocument analysisDocument) {
        String cryptos = String.join(", ",
                analysisDocument.getCryptos() != null && analysisDocument.getCryptos().getEntities() != null
                        ? analysisDocument.getCryptos().getEntities()
                        : java.util.Collections.emptyList()
        );

        Sentiment sentiment = analysisDocument.getSentiment() != null
                ? analysisDocument.getSentiment().getSentiment()
                : Sentiment.NEUTRAL;

        String keyPhrases = analysisDocument.getSentiment() != null && analysisDocument.getSentiment().getKeyPhrases() != null
                ? String.join(", ", analysisDocument.getSentiment().getKeyPhrases())
                : "No key phrases";

        return String.format(
                "%s alert: %s | Risk: %.2f | Sentiment: %s | Key phrases detected: %s",
                analysisDocument.getRisk().getUrgencyLevel(),
                cryptos.isEmpty() ? "No crypto detected" : cryptos,
                analysisDocument.getRisk().getRiskScore(),
                sentiment,
                keyPhrases
        );
    }
}
