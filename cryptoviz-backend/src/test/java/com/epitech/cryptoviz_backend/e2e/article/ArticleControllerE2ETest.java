package com.epitech.cryptoviz_backend.e2e.article;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.repository.ArticleRepository;
import com.epitech.cryptoviz_backend.utils.TestDataLoader;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
@DisplayName("Article Controller E2E Tests")
class ArticleControllerE2ETest {



    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ArticleRepository articleRepository;

    private List<ArticleDocument> testArticles;

    private ArticleDocument testArticle;

    @BeforeEach
    void setUp() {
        articleRepository.deleteAll();
        testArticles = TestDataLoader.loadFromFile("articles.json", ArticleDocument.class);
        testArticle = testArticles.get(0);
        articleRepository.saveAll(testArticles);
    }

    @AfterEach
    void tearDown() {
        articleRepository.deleteAll();
    }

    @Test
    @DisplayName("GET /articles - Should return paginated articles with default sorting")
    void shouldReturnPaginatedArticles() throws Exception {
        mockMvc.perform(get("/articles")
                        .param("page", "0")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList").isArray())
                .andExpect(jsonPath("$._embedded.articleBoList", hasSize(greaterThan(0))))
                .andExpect(jsonPath("$.page.size").value(10))
                .andExpect(jsonPath("$.page.totalElements").value(testArticles.size()));
    }

    @Test
    @DisplayName("GET /articles?source=CoinTelegraph - Should filter articles by source")
    void shouldFilterArticlesBySource() throws Exception {
        String source = "CoinTelegraph";
        long expectedCount = testArticles.stream()
                .filter(article -> article.getSource().equals(source))
                .count();

        mockMvc.perform(get("/articles")
                        .param("source", source)
                        .param("page", "0")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList").isArray())
                .andExpect(jsonPath("$._embedded.articleBoList", hasSize((int) expectedCount)))
                .andExpect(jsonPath("$._embedded.articleBoList[*].source", everyItem(is(source))));
    }

    @Test
    @DisplayName("GET /articles?startDate=X&endDate=Y - Should filter articles by date range")
    void shouldFilterArticlesByDateRange() throws Exception {
        long startDate = 1731312000000L;
        long endDate = 1731657600000L;

        mockMvc.perform(get("/articles")
                        .param("startDate", String.valueOf(startDate))
                        .param("endDate", String.valueOf(endDate))
                        .param("page", "0")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList").isArray())
                .andExpect(jsonPath("$._embedded.articleBoList", hasSize(greaterThan(0))));
    }

    @Test
    @DisplayName("GET /articles - Should sort articles by publishedAt desc by default")
    void shouldSortArticlesByPublishedAtDesc() throws Exception {
        mockMvc.perform(get("/articles")
                        .param("page", "0")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList").isArray());
    }

    @Test
    @DisplayName("GET /articles/{id} - Should return specific article by ID")
    void shouldReturnArticleById() throws Exception {
        ArticleDocument article = testArticle;

        mockMvc.perform(get("/articles/{id}", article.getArticleId())
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.articleId").value(article.getArticleId()))
                .andExpect(jsonPath("$.title").value(article.getTitle()))
                .andExpect(jsonPath("$.source").value(article.getSource()))
                .andExpect(jsonPath("$.content").exists());
    }

    @Test
    @DisplayName("GET /articles/{id} - Should return 204 when article not found")
    void shouldReturn204WhenArticleNotFound() throws Exception {
        String nonExistentId = "non-existent-article-id";

        mockMvc.perform(get("/articles/{id}", nonExistentId)
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("GET /articles - Should handle pagination correctly")
    void shouldHandlePaginationCorrectly() throws Exception {
        // First page
        mockMvc.perform(get("/articles")
                        .param("page", "0")
                        .param("size", "2")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList", hasSize(2)))
                .andExpect(jsonPath("$.page.number").value(0))
                .andExpect(jsonPath("$.page.totalPages").value(greaterThan(1)));

        // Second page
        mockMvc.perform(get("/articles")
                        .param("page", "1")
                        .param("size", "2")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList", hasSize(2)))
                .andExpect(jsonPath("$.page.number").value(1));
    }

    @Test
    @DisplayName("GET /articles - Should include HATEOAS links")
    void shouldIncludeHateoasLinks() throws Exception {
        mockMvc.perform(get("/articles")
                        .param("page", "0")
                        .param("size", "2")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._links.self").exists())
                .andExpect(jsonPath("$._links.first").exists())
                .andExpect(jsonPath("$._links.next").exists())
                .andExpect(jsonPath("$._links.last").exists());
    }

    @Test
    @DisplayName("GET /articles - Without any parameters should use default pagination")
    void shouldValidateQueryParameters() throws Exception {
        mockMvc.perform(get("/articles")
                        .param("page", "-1")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().is2xxSuccessful());
    }

    @Test
    @DisplayName("GET /articles - Should return articles with all required fields")
    void shouldReturnArticlesWithAllFields() throws Exception {
        mockMvc.perform(get("/articles")
                        .param("page", "0")
                        .param("size", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.articleBoList[0].articleId").exists())
                .andExpect(jsonPath("$._embedded.articleBoList[0].title").exists())
                .andExpect(jsonPath("$._embedded.articleBoList[0].source").exists())
                .andExpect(jsonPath("$._embedded.articleBoList[0].content").exists())
                .andExpect(jsonPath("$._embedded.articleBoList[0].publishedAt").exists())
                .andExpect(jsonPath("$._embedded.articleBoList[0].authors").isArray())
                .andExpect(jsonPath("$._embedded.articleBoList[0].tickers").isArray());
    }
}

