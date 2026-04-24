package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.AlertBo;
import com.epitech.cryptoviz_backend.document.bo.AnalysisBo;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import com.epitech.cryptoviz_backend.service.AlertService;
import com.epitech.cryptoviz_backend.service.AnalysisService;
import com.epitech.cryptoviz_backend.service.ArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@ControllerAdvice
@Validated
@RequestMapping(path = "preview", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class PreviewController {

    private final int PREVIEW_COUNT = 3;

    private final ArticleService articleService;
    private final AnalysisService analysisService;
    private final AlertService alertService;

    @GetMapping("/articles")
    public ResponseEntity<List<ArticleBo>> getPreviewArticles() {
        return ResponseEntity.ok(articleService.getLatestArticle(PREVIEW_COUNT));
    }

    @GetMapping("/{articleId}/alerts")
    public ResponseEntity<List<AlertBo>> getPreviewAlerts(@PathVariable String articleId) {
        return ResponseEntity.ok(alertService.getLatestAlerts(articleId, PREVIEW_COUNT));
    }

    @GetMapping("/{articleId}/analysis")
    public ResponseEntity<AnalysisBo> getPreviewAnalysis(@PathVariable String articleId) {
        return ResponseEntity.ok(analysisService.findLastByArticleId(articleId));
    }

}
