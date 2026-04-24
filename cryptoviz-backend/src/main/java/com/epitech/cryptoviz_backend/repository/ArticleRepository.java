package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArticleRepository extends MongoRepository<ArticleDocument, String> {

    Optional<ArticleDocument> findByArticleId(String articleId);
}
