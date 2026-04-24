package com.epitech.cryptoviz_backend.service.event.dto;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class ArticleProcessedEvent extends ApplicationEvent {
    private final ArticleDocument articleDocument;
    private final AnalysisDocument analysisDocument;

    public ArticleProcessedEvent(Object source, ArticleDocument articleDocument, AnalysisDocument analysisDocument) {
        super(source);
        this.articleDocument = articleDocument;
        this.analysisDocument = analysisDocument;
    }
}
