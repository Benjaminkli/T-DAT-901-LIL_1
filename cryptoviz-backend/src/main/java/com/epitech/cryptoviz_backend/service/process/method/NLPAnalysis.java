package com.epitech.cryptoviz_backend.service.process.method;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;
import com.epitech.cryptoviz_backend.document.dto.RiskAssessmentResult;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;
import com.epitech.cryptoviz_backend.service.process.method.contrat.ProcessAnalysis;
import com.epitech.cryptoviz_backend.service.process.stubs.standford.StandfordEntityExtractor;
import com.epitech.cryptoviz_backend.service.process.stubs.standford.StandfordMarketSignal;
import com.epitech.cryptoviz_backend.service.process.stubs.standford.StandfordRiskAssessor;
import com.epitech.cryptoviz_backend.service.process.stubs.standford.StanfordSentimentAnalyzer;
import com.epitech.cryptoviz_backend.utils.StringUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.ZonedDateTime;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
@RequiredArgsConstructor
public class NLPAnalysis implements ProcessAnalysis {

    private static final String ID = "analysis";

    private final StandfordEntityExtractor standfordEntityExtractor;
    private final StandfordMarketSignal standfordMarketSignal;
    private final StandfordRiskAssessor standfordRiskAssessor;
    private final StanfordSentimentAnalyzer stanfordSentimentAnalyzer;

    private final Clock clockUTC;

    @Override
    public AnalysisDocument process(ArticleDocument articleDocument) {
        String text = StringUtils.merge(articleDocument.getTitle(), articleDocument.getContent());

        // Process independent NLP tasks in parallel for better performance
        try {
            CompletableFuture<CryptoEntityResult> cryptoFuture = processEntityExtraction(text, articleDocument.getTickers());
            CompletableFuture<MarketSignalResult> marketFuture = processMarketSignals(text);
            CompletableFuture<SentimentResult> sentimentFuture = processSentiment(text);

            // Wait for all parallel tasks to complete
            CompletableFuture.allOf(cryptoFuture, marketFuture, sentimentFuture).join();

            CryptoEntityResult crypto = cryptoFuture.get();
            MarketSignalResult market = marketFuture.get();
            SentimentResult sentiment = sentimentFuture.get();

            // Risk assessment depends on crypto and sentiment, so run after
            RiskAssessmentResult risk = standfordRiskAssessor.assess(text, crypto, sentiment);

            return AnalysisDocument
                    .builder()
                    .analysisId(StringUtils.buildCustomId(articleDocument.getCanonicalUrl(), ID, UUID.randomUUID().toString()))
                    .articleId(articleDocument.getArticleId())
                    .cryptos(crypto)
                    .signals(market)
                    .sentiment(sentiment)
                    .risk(risk)
                    .timestamp(ZonedDateTime.now(clockUTC).toEpochSecond())
                    .build();
        } catch (Exception e) {
            log.error("Error during parallel NLP processing for article {}", articleDocument.getArticleId(), e);
            throw new RuntimeException("Failed to process NLP analysis", e);
        }
    }

    @Async("nlpTaskExecutor")
    public CompletableFuture<CryptoEntityResult> processEntityExtraction(String text, java.util.List<String> tickers) {
        return CompletableFuture.completedFuture(standfordEntityExtractor.extract(text, tickers));
    }

    @Async("nlpTaskExecutor")
    public CompletableFuture<MarketSignalResult> processMarketSignals(String text) {
        return CompletableFuture.completedFuture(standfordMarketSignal.detect(text));
    }

    @Async("nlpTaskExecutor")
    public CompletableFuture<SentimentResult> processSentiment(String text) {
        return CompletableFuture.completedFuture(stanfordSentimentAnalyzer.sentiment(text));
    }
}
