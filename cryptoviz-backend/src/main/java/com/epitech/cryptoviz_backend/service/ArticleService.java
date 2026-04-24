package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.configuration.exception.business.ArticleNotFoundException;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import com.epitech.cryptoviz_backend.document.dto.ArticleParams;
import com.epitech.cryptoviz_backend.kafka.processor.AnalysisProcessor;
import com.epitech.cryptoviz_backend.kafka.processor.ArticleProcessor;
import com.epitech.cryptoviz_backend.mapper.ArticleMapper;
import com.epitech.cryptoviz_backend.repository.ArticleRepository;
import com.epitech.cryptoviz_backend.repository.ArticleRepositoryCustomImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

import static org.springframework.data.domain.Sort.Direction.DESC;

@Slf4j
@Service
@RequiredArgsConstructor
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final ArticleRepositoryCustomImpl articleRepositoryCustom;
    private final ArticleMapper articleMapper;
    private final AnalysisProcessor analysisProcessor;
    private final AnalysisService analysisService;

    public ArticleDocument findByArticleIdOrNull(String articleId) {
        return articleRepository.findByArticleId(articleId).orElse(null);
    }

    public ArticleDocument findByArticleIdOrThrow(String articleId) {
        return articleRepository.findByArticleId(articleId)
                .orElseThrow(() -> new ArticleNotFoundException(articleId));
    }

    public ArticleDocument update(String id, ArticleDocument updateValues) {

        ArticleDocument document = this.findByArticleIdOrThrow(id);

        document.setArticleId(updateValues.getArticleId());
        document.setTitle(updateValues.getTitle());
        document.setSource(updateValues.getSource());
        document.setCanonicalUrl(updateValues.getCanonicalUrl());
        document.setUrl(updateValues.getUrl());
        document.setTitle(updateValues.getTitle());
        document.setAuthors(updateValues.getAuthors());
        document.setCategories(updateValues.getCategories());
        document.setTags(updateValues.getTags());
        document.setSummary(updateValues.getSummary());
        document.setTickers(updateValues.getTickers());
        document.setImages(updateValues.getImages());
        document.setFetchedAt(updateValues.getFetchedAt());
        document.setContent(updateValues.getContent());
        document.setContentHash(updateValues.getContentHash());

        if (updateValues.getPublishedAt() != null) {
            document.setPublishedAt(updateValues.getPublishedAt());
        }

        if (updateValues.getMetadata() != null) {
            document.setMetadata(updateValues.getMetadata());
        }


        return articleRepository.save(document);
    }

    public ArticleDocument save(ArticleDocument articleDocument) {
        return articleRepository.save(articleDocument);
    }

    public Page<ArticleBo> paginate(Pageable pageable, ArticleParams params) {

        Pageable effectivePageable = pageable.getSort().isUnsorted()
                ? PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by(DESC, "publishedAt"))
                : pageable;

        Page<ArticleDocument> documents = articleRepositoryCustom.findByFilters(
                params,
                effectivePageable
        );

        return documents.map(articleMapper::toBo);
    }

    @Transactional
    public void initAnalysis(List<String> articleIds, boolean force) {
        articleIds.stream()
                .map(String::trim)
                .distinct()
                .forEach(articleId -> {
                    articleRepository.findByArticleId(articleId).ifPresent(article -> {;
                        List<AnalysisDocument> existingAnalyses = analysisService.findByArticleId(articleId);
                        if (existingAnalyses.isEmpty() || force) {
                            analysisProcessor.analyzeArticle(article);
                        }
                    });
                });
    }

    public List<ArticleBo> getLatestArticle(int count) {
        Pageable pageable = PageRequest.of(0, count, Sort.by(DESC, "publishedAt"));
        Page<ArticleDocument> documents = articleRepository.findAll(pageable);
        return documents.map(articleMapper::toBo).getContent();
    }

    public void reprocessFailedAnalysisArticles() {
        List<ArticleDocument> articlesToReprocess = articleRepository.findAll();
        articlesToReprocess.forEach(article -> {
            boolean hasAnalysis = analysisService.analysisExistForArticle(article.getArticleId());
            if (!hasAnalysis) {
                log.info("Reprocessing article with ID {} for analysis.", article.getArticleId());
                analysisProcessor.analyzeArticle(article);
            }
        });
    }

    @Cacheable(value = "articleSources", cacheManager = "redisVeryLongExpirationCacheManager", key = "'sources'")
    public Set<String> getAllSources() {
        return articleRepositoryCustom.findAllSources();
    }
}

