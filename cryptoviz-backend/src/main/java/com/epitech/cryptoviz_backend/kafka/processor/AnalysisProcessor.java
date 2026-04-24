package com.epitech.cryptoviz_backend.kafka.processor;

import com.epitech.cryptoviz_backend.configuration.enums.Method;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.repository.AnalysisRepository;
import com.epitech.cryptoviz_backend.service.event.WebSocketEventPublisher;
import com.epitech.cryptoviz_backend.service.process.Orchestrator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class AnalysisProcessor {

    private final Orchestrator orchestrator;
    private final AnalysisRepository analysisRepository;
    private final WebSocketEventPublisher webSocketEventPublisher;

    @Value("${app.analysis.method}")
    private String method;

    public Optional<AnalysisDocument> analyzeArticle(ArticleDocument document) {
        try {
            AnalysisDocument analysisDocument = orchestrator.orchestrate(document, Method.valueOf(method));
            AnalysisDocument savedAnalysis = analysisRepository.save(analysisDocument);
            webSocketEventPublisher.publishAnalysis(savedAnalysis);
            return Optional.of(savedAnalysis);
        } catch (Exception e) {
            log.error("Error processing article: {}", document.getArticleId(), e);
            return Optional.empty();
        }
    }

}