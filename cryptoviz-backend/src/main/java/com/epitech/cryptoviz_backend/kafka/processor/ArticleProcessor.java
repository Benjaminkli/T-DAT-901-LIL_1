package com.epitech.cryptoviz_backend.kafka.processor;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.mapper.ArticleMapper;
import com.epitech.cryptoviz_backend.service.ArticleService;
import com.epitech.cryptoviz_backend.utils.LogUtils;
import com.epitech.cryptoviz_backend.utils.ObjectUtils;
import cryptoviz.Article;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class ArticleProcessor {

    @Value("${app.analysis.enabledForUpdatedArticles}")
    private boolean analysisEnabledForUpdatedArticles;

    private final ArticleService articleService;
    private final ArticleMapper articleMapper;

    public Optional<ArticleDocument> processArticle(Article avro) {
        ArticleDocument existing = articleService.findByArticleIdOrNull(avro.getArticleId());

        if (isNewArticle(existing)) {
            return Optional.of(saveOrUpdateArticle(null, avro));
        }

        if (isUpdatedArticle(existing, avro)) {
            if (!analysisEnabledForUpdatedArticles) {
                LogUtils.logArticleChanges(existing, avro);
                // log.warn("Article updated but analysis for updated articles is disabled: {}", avro.getArticleId());
                return Optional.empty();
            }
            return Optional.of(saveOrUpdateArticle(existing, avro));
        }

        return Optional.empty();
    }

    private boolean isNewArticle(ArticleDocument existingArticle) {
        return existingArticle == null;
    }

    private boolean isUpdatedArticle(ArticleDocument existingArticle, Article articleAvro) {
        return !ObjectUtils.isContentHashEqual(existingArticle.getContentHash(), articleAvro.getContentHash());
    }

    private ArticleDocument saveOrUpdateArticle(ArticleDocument existingArticle, Article articleAvro) {
        if (existingArticle == null) {
            log.warn("New article received: {}", articleAvro.getArticleId());
            ArticleDocument newArticle = articleMapper.avroToDocument(articleAvro);
            return articleService.save(newArticle);
        } else {
            log.warn("Article updated: {}", articleAvro.getArticleId());
            ArticleDocument updatedArticle = articleMapper.avroToDocument(articleAvro);
            return articleService.update(existingArticle.getArticleId(), updatedArticle);
        }
    }
}
