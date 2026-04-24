package com.epitech.cryptoviz_backend.unit.article;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import com.epitech.cryptoviz_backend.document.dto.ArticleParams;
import com.epitech.cryptoviz_backend.mapper.ArticleMapper;
import com.epitech.cryptoviz_backend.repository.ArticleRepository;
import com.epitech.cryptoviz_backend.repository.ArticleRepositoryCustomImpl;
import com.epitech.cryptoviz_backend.service.ArticleService;
import com.epitech.cryptoviz_backend.utils.TestDataLoader;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Article Service Unit Tests")
class ArticleServiceTest {

    @Mock
    private ArticleRepository articleRepository;

    @Mock
    private ArticleRepositoryCustomImpl articleRepositoryCustom;

    @Mock
    private ArticleMapper articleMapper;

    @InjectMocks
    private ArticleService articleService;

    private List<ArticleDocument> testArticles;
    private ArticleDocument testArticle;

    @BeforeEach
    void setUp() {
        testArticles = TestDataLoader.loadFromFile("articles.json", ArticleDocument.class);
        testArticle = testArticles.get(0);
    }

    @Test
    @DisplayName("Should paginate articles with default sorting by publishedAt desc")
    void shouldPaginateArticlesWithDefaultSorting() {
        // Given
        Pageable pageable = PageRequest.of(0, 10);
        Pageable expectedPageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "publishedAt"));
        ArticleParams params = new ArticleParams();

        Page<ArticleDocument> documentsPage = new PageImpl<>(testArticles, expectedPageable, testArticles.size());
        when(articleRepositoryCustom.findByFilters(new ArticleParams(), expectedPageable)).thenReturn(documentsPage);

        ArticleBo mockBo = new ArticleBo(
                testArticle.getArticleId(),
                testArticle.getSource(),
                testArticle.getCanonicalUrl(),
                testArticle.getUrl(),
                testArticle.getTitle(),
                testArticle.getSummary(),
                testArticle.getContent(),
                testArticle.getAuthors(),
                testArticle.getCategories(),
                testArticle.getTags(),
                testArticle.getTickers(),
                testArticle.getImages(),
                testArticle.getPublishedAt(),
                testArticle.getFetchedAt(),
                testArticle.getContentHash(),
                testArticle.getMetadata()
        );
        when(articleMapper.toBo(any(ArticleDocument.class))).thenReturn(mockBo);

        // When
        Page<ArticleBo> result = articleService.paginate(pageable, params);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(testArticles.size());
        verify(articleRepositoryCustom).findByFilters(new ArticleParams(), expectedPageable);
    }

    @Test
    @DisplayName("Should filter articles by source")
    void shouldFilterArticlesBySource() {
        // Given
        String source = "CoinTelegraph";
        Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "publishedAt"));
        ArticleParams params = new ArticleParams(source, null, null, null);

        List<ArticleDocument> articles = TestDataLoader.loadFromFile("articles.json", ArticleDocument.class);

        List<ArticleDocument> filteredArticles = articles.stream()
                .filter(article -> source.equals(article.getSource()))
                .toList();

        Page<ArticleDocument> documentsPage = new PageImpl<>(filteredArticles, pageable, filteredArticles.size());

        when(articleRepositoryCustom.findByFilters(new ArticleParams(source, null, null, null), pageable)).thenReturn(documentsPage);

        ArticleBo mockBo = getArticleBo(filteredArticles);
        when(articleMapper.toBo(any(ArticleDocument.class))).thenReturn(mockBo);

        // When
        Page<ArticleBo> result = articleService.paginate(pageable, params);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(filteredArticles.size());
        verify(articleRepositoryCustom).findByFilters(new ArticleParams(source, null, null, null), pageable);
    }

    @Test
    @DisplayName("Should filter articles by date range")
    void shouldFilterArticlesByDateRange() {
        // Given
        Long startDate = 1731312000000L;
        Long endDate = 1731657600000L;
        Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "publishedAt"));
        ArticleParams params = new ArticleParams(null, null, startDate, endDate);

        Page<ArticleDocument> documentsPage = new PageImpl<>(testArticles, pageable, testArticles.size());
        when(articleRepositoryCustom.findByFilters(new ArticleParams(null, null, startDate, endDate), pageable)).thenReturn(documentsPage);

        ArticleBo mockBo = new ArticleBo(
                testArticle.getArticleId(), testArticle.getSource(), testArticle.getCanonicalUrl(),
                testArticle.getUrl(), testArticle.getTitle(), testArticle.getSummary(),
                testArticle.getContent(), testArticle.getAuthors(), testArticle.getCategories(),
                testArticle.getTags(), testArticle.getTickers(), testArticle.getImages(),
                testArticle.getPublishedAt(), testArticle.getFetchedAt(),
                testArticle.getContentHash(), testArticle.getMetadata()
        );
        when(articleMapper.toBo(any(ArticleDocument.class))).thenReturn(mockBo);

        // When
        Page<ArticleBo> result = articleService.paginate(pageable, params);

        // Then
        assertThat(result).isNotNull();
        verify(articleRepositoryCustom).findByFilters(new ArticleParams(null, null, startDate, endDate), pageable);
    }

    @Test
    @DisplayName("Should find article by articleId")
    void shouldFindArticleByArticleId() {
        // Given
        String articleId = testArticle.getArticleId();
        when(articleRepository.findByArticleId(articleId)).thenReturn(Optional.of(testArticle));

        // When
        ArticleDocument result = articleService.findByArticleIdOrNull(articleId);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getArticleId()).isEqualTo(articleId);
        assertThat(result.getTitle()).isEqualTo(testArticle.getTitle());
        verify(articleRepository).findByArticleId(articleId);
    }

    @Test
    @DisplayName("Should return null when article not found by articleId")
    void shouldReturnNullWhenArticleNotFound() {
        // Given
        String articleId = "non-existent-id";
        when(articleRepository.findByArticleId(articleId)).thenReturn(Optional.empty());

        // When
        ArticleDocument result = articleService.findByArticleIdOrNull(articleId);

        // Then
        assertThat(result).isNull();
        verify(articleRepository).findByArticleId(articleId);
    }

    @Test
    @DisplayName("Should save article successfully")
    void shouldSaveArticle() {
        // Given
        when(articleRepository.save(any(ArticleDocument.class))).thenReturn(testArticle);

        // When
        ArticleDocument result = articleService.save(testArticle);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getArticleId()).isEqualTo(testArticle.getArticleId());
        verify(articleRepository).save(testArticle);
    }

    private static ArticleBo getArticleBo(List<ArticleDocument> filteredArticles) {
        ArticleDocument firstArticle = filteredArticles.get(0);
        return new ArticleBo(
                firstArticle.getArticleId(), firstArticle.getSource(), firstArticle.getCanonicalUrl(),
                firstArticle.getUrl(), firstArticle.getTitle(), firstArticle.getSummary(),
                firstArticle.getContent(), firstArticle.getAuthors(), firstArticle.getCategories(),
                firstArticle.getTags(), firstArticle.getTickers(), firstArticle.getImages(),
                firstArticle.getPublishedAt(), firstArticle.getFetchedAt(),
                firstArticle.getContentHash(), firstArticle.getMetadata()
        );
    }
}

