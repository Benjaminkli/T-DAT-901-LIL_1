package com.epitech.cryptoviz_backend.service.process.method;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.service.process.method.contrat.ProcessAnalysis;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LLMAnalysis implements ProcessAnalysis {


    @Override
    public AnalysisDocument process(ArticleDocument articleDocument) {
        return null;
    }
}
