package com.epitech.cryptoviz_backend.service.process;

import com.epitech.cryptoviz_backend.configuration.enums.Method;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.service.process.method.LLMAnalysis;
import com.epitech.cryptoviz_backend.service.process.method.NLPAnalysis;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.function.Function;

@Service
@RequiredArgsConstructor
public class Orchestrator {

    private final LLMAnalysis llmAnalysis;
    private final NLPAnalysis nlpAnalysis;

    private Map<Method, Function<ArticleDocument, AnalysisDocument>> processMap;

    @PostConstruct
    private void init() {
        processMap = Map.of(
                Method.NLP, nlpAnalysis::process,
                Method.LLM, llmAnalysis::process
        );
    }


    public AnalysisDocument orchestrate(ArticleDocument articleDocument, Method method) {
        return processMap.get(method).apply(articleDocument);
    }
}
