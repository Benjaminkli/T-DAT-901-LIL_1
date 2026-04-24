package com.epitech.cryptoviz_backend.document.dto.sub;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CryptoMention  {
    private String symbol;
    private String name;
    private int mentions;
    private double contextScore; // Score based on the context in which the crypto is mentioned (e.g., sentiment, relevance)
    private Sentiment sentiment;
}
