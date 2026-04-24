package com.epitech.cryptoviz_backend.service.process.method.contrat;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;

public interface ProcessAnalysis {

    AnalysisDocument process(ArticleDocument articleDocument);
}
