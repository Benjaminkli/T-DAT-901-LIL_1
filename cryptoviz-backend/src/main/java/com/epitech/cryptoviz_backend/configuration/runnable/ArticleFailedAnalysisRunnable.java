package com.epitech.cryptoviz_backend.configuration.runnable;

import com.epitech.cryptoviz_backend.service.ArticleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

@Slf4j
@Component
@RequiredArgsConstructor
@Service
public class ArticleFailedAnalysisRunnable implements Runnable {

    private final ArticleService articleService;

    @Override
    public void run() {
        log.info("[ArticleFailedAnalysisRunnable] Start reprocessing articles with failed analysis");
        try {
            articleService.reprocessFailedAnalysisArticles();
        } catch (Exception e) {
            log.error("[ArticleFailedAnalysisRunnable] Error during reprocessing articles with failed analysis", e);
        }
    }
}
