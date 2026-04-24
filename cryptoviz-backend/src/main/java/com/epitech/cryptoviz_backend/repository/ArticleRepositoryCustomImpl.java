package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.dto.ArticleMetricsAggreationResult;
import com.epitech.cryptoviz_backend.document.dto.ArticleParams;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Repository
public class ArticleRepositoryCustomImpl {

    private final MongoTemplate mongoTemplate;

    public ArticleRepositoryCustomImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public ArticleMetricsAggreationResult calculateArticleMetrics() {
        long oneHourAgo = (System.currentTimeMillis() / 1000) - 3600;

        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.facet()
                .and(Aggregation.count().as("totalArticles")).as("counts")
                .and(Aggregation.match(Criteria.where("fetchedAt").gte(oneHourAgo)),
                     Aggregation.count().as("lastHourArticles")).as("lastHour"),
            Aggregation.project()
                .and("counts.totalArticles").arrayElementAt(0).as("totalArticles")
                .and("lastHour.lastHourArticles").arrayElementAt(0).as("lastHourArticles")
        );

        return mongoTemplate.aggregate(aggregation, "articles", ArticleMetricsAggreationResult.class)
            .getUniqueMappedResult();
    }

    public Page<ArticleDocument> findByFilters(ArticleParams params, Pageable pageable) {
        Query query = new Query();
        List<Criteria> criteria = new ArrayList<>();

        String source = params.getSource();
        String search = params.getSearch();
        Long startDate = params.getStartDate();
        Long endDate = params.getEndDate();

        if (source != null) {
            criteria.add(Criteria.where("source").is(source));
        }

        if (search != null) {
            criteria.add(Criteria.where("title").regex(search, "i"));
        }

        if (startDate != null) {
            criteria.add(Criteria.where("publishedAt").gte(startDate));
        }

        if (endDate != null) {
            criteria.add(Criteria.where("publishedAt").lte(endDate));
        }

        if (!criteria.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(criteria.toArray(new Criteria[0])));
        }

        long total = mongoTemplate.count(query, ArticleDocument.class);

        query.with(pageable);
        List<ArticleDocument> documents = mongoTemplate.find(query, ArticleDocument.class);

        return new PageImpl<>(documents, pageable, total);
    }

    public Set<String> findAllSources() {
        return new HashSet<>(mongoTemplate.query(ArticleDocument.class)
                .distinct("source")
                .as(String.class)
                .all());
    }


}
