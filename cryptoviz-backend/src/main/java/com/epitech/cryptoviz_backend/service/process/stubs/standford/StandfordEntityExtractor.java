package com.epitech.cryptoviz_backend.service.process.stubs.standford;

import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.service.process.method.contrat.EntityExtractor;
import edu.stanford.nlp.pipeline.CoreDocument;
import edu.stanford.nlp.pipeline.CoreEntityMention;
import edu.stanford.nlp.pipeline.StanfordCoreNLP;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

import static com.epitech.cryptoviz_backend.utils.CryptoUtils.KNOWN_CRYPTOS;

@Slf4j
@Service
@RequiredArgsConstructor
public class StandfordEntityExtractor implements EntityExtractor {

    private final StanfordCoreNLP pipeline;

    @Override
    @Cacheable(
            cacheManager = "redisNlpCacheManager",
            cacheNames = "entityExtraction",
            key = "#text != null ? #text.hashCode() : 'tickers-only-' + (#tickers != null ? #tickers.hashCode() : 'empty')"
    )
    public CryptoEntityResult extract(String text, List<String> tickers) {
        if ((text == null || text.isBlank()) && (tickers == null || tickers.isEmpty())) {
            return CryptoEntityResult.builder()
                    .entities(Collections.emptyList())
                    .method("stanford+tickers+whitelist")
                    .reasoning("Empty text and tickers")
                    .build();
        }

        List<CoreEntityMention> entityMentions;
        List<String> nlpEntities = Collections.emptyList();
        if (text != null && !text.isBlank()) {
            CoreDocument document = new CoreDocument(text);
            pipeline.annotate(document);
            entityMentions = document.entityMentions().stream()
                    .filter(em -> KNOWN_CRYPTOS.contains(em.text().toLowerCase()))
                    .toList();
            nlpEntities = entityMentions.stream()
                    .map(CoreEntityMention::text)
                    .toList();
        }

        Set<String> nlpCryptos = nlpEntities.stream()
                .filter(KNOWN_CRYPTOS::contains)
                .collect(Collectors.toSet());

        Set<String> tickersCryptos = tickers == null ? Collections.emptySet() :
                tickers.stream()
                        .filter(ticker -> KNOWN_CRYPTOS.contains(ticker.toLowerCase()))
                        .collect(Collectors.toSet());


        Set<String> mergedCryptos = new LinkedHashSet<>();
        mergedCryptos.addAll(nlpCryptos);
        mergedCryptos.addAll(tickersCryptos);

        double avgConfidence = calculateAvgConfidence(mergedCryptos, nlpCryptos, tickersCryptos);

        return CryptoEntityResult.builder()
                .entities(new ArrayList<>(mergedCryptos))
                .method("stanford+tickers+whitelist")
                .reasoning("Fusion NLP, tickers et whitelist")
                .totalMentions(mergedCryptos.size())
                .avgConfidence(avgConfidence)
                .build();
    }

    private double calculateAvgConfidence(Set<String> merged, Set<String> nlp, Set<String> tickers) {
        if (merged.isEmpty()) return 0.0;
        double sum = 0.0;
        for (String c : merged) {
            if (nlp.contains(c) && tickers.contains(c)) sum += 1.0;
            else if (KNOWN_CRYPTOS.contains(c)) sum += 0.9;
            else sum += 0.7;
        }
        return sum / merged.size();
    }
}