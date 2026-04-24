package com.epitech.cryptoviz_backend.document.dto;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SentimentResult {
    private double overallSentiment; // -1.0 to 1.0
    private Sentiment sentiment; // positive, negative, neutral
    private double confidence; // 0.0 - 1.0 (confidence is how sure the model is about the sentiment)
    private List<String> keyPhrases; // key phrases that influenced the sentiment
    private String reasoning; // brief explanation of why the sentiment was assigned
    private String method; // ai, stanford, other
}
