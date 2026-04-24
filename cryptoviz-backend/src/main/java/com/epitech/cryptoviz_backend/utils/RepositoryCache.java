package com.epitech.cryptoviz_backend.utils;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.repository.ArticleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RepositoryCache {

    private final ArticleRepository articleRepository;

    @Cacheable(cacheManager = "redisMediumExpirationCacheManager", cacheNames = "articleById" )
    public Optional<ArticleDocument> findArticleById(String articleId) {
        return articleRepository.findByArticleId(articleId);
    }
}
