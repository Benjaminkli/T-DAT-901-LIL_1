package com.epitech.cryptoviz_backend.unit.analysis;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;
import com.epitech.cryptoviz_backend.service.process.stubs.standford.StanfordSentimentAnalyzer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

public class StandfordSentimentAnalyzerTest {

    @Test
    @DisplayName("Should handle empty text gracefully")
    void testEmptyText() {
        // Given
        StanfordSentimentAnalyzer sentimentAnalyzer = new StanfordSentimentAnalyzer(null);
        String emptyText = "";

        // When
        SentimentResult result = sentimentAnalyzer.sentiment(emptyText);

        // Then
        assertThat(result.getSentiment()).isEqualTo(Sentiment.NEUTRAL);
        assertThat(result.getOverallSentiment()).isEqualTo(0.0);
        assertThat(result.getConfidence()).isEqualTo(0.0);
        assertThat(result.getMethod()).isEqualTo("stanford");
        assertThat(result.getReasoning()).isEqualTo("Empty text provided");
        assertThat(result.getKeyPhrases()).isEmpty();
    }

    @Test
    @DisplayName("Should handle null text gracefully")
    void testNullText() {
        // Given
        StanfordSentimentAnalyzer sentimentAnalyzer = new StanfordSentimentAnalyzer(null);
        String nullText = null;

        // When
        SentimentResult result = sentimentAnalyzer.sentiment(nullText);

        // Then
        assertThat(result.getSentiment()).isEqualTo(Sentiment.NEUTRAL);
        assertThat(result.getOverallSentiment()).isEqualTo(0.0);
        assertThat(result.getConfidence()).isEqualTo(0.0);
        assertThat(result.getMethod()).isEqualTo("stanford");
        assertThat(result.getReasoning()).isEqualTo("Empty text provided");
    }

    @Test
    @DisplayName("Should handle blank text gracefully")
    void testBlankText() {
        // Given
        StanfordSentimentAnalyzer sentimentAnalyzer = new StanfordSentimentAnalyzer(null);
        String blankText = "   ";

        // When
        SentimentResult result = sentimentAnalyzer.sentiment(blankText);

        // Then
        assertThat(result.getSentiment()).isEqualTo(Sentiment.NEUTRAL);
        assertThat(result.getOverallSentiment()).isEqualTo(0.0);
        assertThat(result.getMethod()).isEqualTo("stanford");
    }
}
