package com.epitech.cryptoviz_backend.service.process.stubs.standford;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;
import com.epitech.cryptoviz_backend.service.process.method.contrat.SentimentAnalysis;
import edu.stanford.nlp.pipeline.CoreDocument;
import edu.stanford.nlp.pipeline.CoreSentence;
import edu.stanford.nlp.pipeline.StanfordCoreNLP;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StanfordSentimentAnalyzer implements SentimentAnalysis {

    private final StanfordCoreNLP pipeline;

    @Override
    @Cacheable(cacheManager = "redisNlpCacheManager", cacheNames = "nlpAnalysis", key = "#text.hashCode()")
    public SentimentResult sentiment(String text) {
        if (text == null || text.isBlank()) {
            return SentimentResult.builder()
                    .overallSentiment(0.0)
                    .sentiment(Sentiment.NEUTRAL)
                    .confidence(0.0)
                    .keyPhrases(Collections.emptyList())
                    .reasoning("Empty text provided")
                    .method("stanford")
                    .build();
        }

        CoreDocument doc = new CoreDocument(text);
        pipeline.annotate(doc);

        int totalScore = 0;
        int count = 0;
        Map<Sentiment, Integer> sentimentCount = new EnumMap<>(Sentiment.class);

        for (CoreSentence sentence : doc.sentences()) {
            String s = sentence.sentiment();
            Sentiment mapped = switch (s) {
                case "Positive" -> Sentiment.POSITIVE;
                case "Negative" -> Sentiment.NEGATIVE;
                default -> Sentiment.NEUTRAL;
            };

            sentimentCount.merge(mapped, 1, Integer::sum);

            if (mapped == Sentiment.POSITIVE) totalScore++;
            if (mapped == Sentiment.NEGATIVE) totalScore--;
            count++;
        }

        double avgScore = count > 0 ? (double) totalScore / count : 0.0;

        Sentiment global;
        if (avgScore > 0.1) global = Sentiment.POSITIVE;
        else if (avgScore < -0.1) global = Sentiment.NEGATIVE;
        else global = Sentiment.NEUTRAL;

        double confidence = sentimentCount.values().stream()
                .mapToInt(Integer::intValue)
                .max()
                .orElse(0) / (double) Math.max(count, 1);

        List<String> keyPhrases = doc.sentences().stream()
                .map(CoreSentence::text)
                .limit(3) // top 3 influential phrases
                .collect(Collectors.toList());

        return SentimentResult.builder()
                .overallSentiment(avgScore)
                .sentiment(global)
                .confidence(confidence)
                .keyPhrases(keyPhrases)
                .reasoning("Computed from " + count + " sentences with StanfordCoreNLP")
                .method("stanford")
                .build();
    }
}