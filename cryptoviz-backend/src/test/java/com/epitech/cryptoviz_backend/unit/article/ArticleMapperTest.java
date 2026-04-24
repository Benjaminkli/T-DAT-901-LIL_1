package com.epitech.cryptoviz_backend.unit.article;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import com.epitech.cryptoviz_backend.mapper.ArticleMapper;
import com.epitech.cryptoviz_backend.utils.TestDataLoader;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@DisplayName("Article Mapper Tests")
class ArticleMapperTest {

    @Autowired
    private ArticleMapper articleMapper;

    private List<ArticleDocument> testArticles;

    private ArticleDocument testArticle;

    @BeforeEach
    void setUp() {
        testArticles = TestDataLoader.loadFromFile("articles.json", ArticleDocument.class);
        testArticle = testArticles.get(0);
    }

    @Test
    @DisplayName("Should map ArticleDocument to ArticleBo correctly")
    void shouldMapArticleDocumentToArticleBo() {
        // When
        ArticleBo result = articleMapper.toBo(testArticle);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.articleId()).isEqualTo(testArticle.getArticleId());
        assertThat(result.title()).isEqualTo(testArticle.getTitle());
        assertThat(result.source()).isEqualTo(testArticle.getSource());
        assertThat(result.content()).isEqualTo(testArticle.getContent());
        assertThat(result.summary()).isEqualTo(testArticle.getSummary());
        assertThat(result.url()).isEqualTo(testArticle.getUrl());
        assertThat(result.canonicalUrl()).isEqualTo(testArticle.getCanonicalUrl());
        assertThat(result.publishedAt()).isEqualTo(testArticle.getPublishedAt());
        assertThat(result.fetchedAt()).isEqualTo(testArticle.getFetchedAt());
    }

    @Test
    @DisplayName("Should map lists correctly")
    void shouldMapListsCorrectly() {
        // When
        ArticleBo result = articleMapper.toBo(testArticle);

        // Then
        assertThat(result.authors()).isEqualTo(testArticle.getAuthors());
        assertThat(result.categories()).isEqualTo(testArticle.getCategories());
        assertThat(result.tags()).isEqualTo(testArticle.getTags());
        assertThat(result.tickers()).isEqualTo(testArticle.getTickers());
        assertThat(result.images()).isEqualTo(testArticle.getImages());
    }

    @Test
    @DisplayName("Should map metadata correctly")
    void shouldMapMetadataCorrectly() {
        // When
        ArticleBo result = articleMapper.toBo(testArticle);

        // Then
        assertThat(result.metadata()).isEqualTo(testArticle.getMetadata());
        assertThat(result.metadata()).containsKeys("readTime", "difficulty");
    }

    @Test
    @DisplayName("Should handle null values gracefully")
    void shouldHandleNullValuesGracefully() {
        // Given
        ArticleDocument articleWithNulls = ArticleDocument.builder()
                .articleId("test-id")
                .title("Test Title")
                .build();

        // When
        ArticleBo result = articleMapper.toBo(articleWithNulls);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.articleId()).isEqualTo("test-id");
        assertThat(result.title()).isEqualTo("Test Title");
        assertThat(result.authors()).isNull();
        assertThat(result.metadata()).isNull();
    }

    @Test
    @DisplayName("Should map all test articles correctly")
    void shouldMapAllTestArticles() {
        // Given
        List<ArticleDocument> articleDocuments = testArticles;

        // When & Then
        articleDocuments.forEach(article -> {
            ArticleBo result = articleMapper.toBo(article);
            assertThat(result).isNotNull();
            assertThat(result.articleId()).isEqualTo(article.getArticleId());
            assertThat(result.title()).isEqualTo(article.getTitle());
            assertThat(result.source()).isEqualTo(article.getSource());
        });
    }
}

