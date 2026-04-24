package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.configuration.enums.UrgencyLevel;
import com.epitech.cryptoviz_backend.document.dto.MetricsAggregationResult;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Repository;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

@Repository
public class AnalysisRepositoryCustomImpl {

    private final MongoTemplate mongoTemplate;

    public AnalysisRepositoryCustomImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public MetricsAggregationResult calculateAllMetrics() {
        long oneHourAgo = (System.currentTimeMillis() / 1000) - 3600;

        Aggregation aggregation = newAggregation(
                facet()
                        .and(count().as("totalAnalyses")).as("counts")
                        .and(match(Criteria.where("timestamp").gte(oneHourAgo)),
                                count().as("lastHourAnalyses")).as("lastHour")

                        // Sentiments
                        .and(match(Criteria.where("sentiment.sentiment").is(Sentiment.POSITIVE)),
                                count().as("positiveCount")).as("positive")
                        .and(match(Criteria.where("sentiment.sentiment").is(Sentiment.NEGATIVE)),
                                count().as("negativeCount")).as("negative")
                        .and(match(Criteria.where("sentiment.sentiment").is(Sentiment.NEUTRAL)),
                                count().as("neutralCount")).as("neutral")

                        // Urgencies
                        .and(match(Criteria.where("risk.urgencyLevel").in(UrgencyLevel.HIGH, UrgencyLevel.CRITICAL)),
                                count().as("highCriticalCount")).as("highCritical")
                        .and(match(Criteria.where("risk.urgencyLevel").is(UrgencyLevel.MEDIUM)),
                                count().as("mediumCount")).as("medium")
                        .and(match(Criteria.where("risk.urgencyLevel").is(UrgencyLevel.LOW)),
                                count().as("lowCount")).as("low")

                        // Risk score
                        .and(group().avg("risk.riskScore").as("avgRiskScore")).as("avgRisk")

                        // Cryptos
                        .and(unwind("cryptos.entities"),
                                group().addToSet("cryptos.entities").as("distinctCryptos"),
                                project().and("distinctCryptos").as("cryptos")).as("cryptos")
                        .and(unwind("cryptos.entities"),
                                count().as("totalCryptoMentions")).as("cryptoCount")

                        // Sentiment polarity
                        .and(match(Criteria.where("sentiment.sentiment").is(Sentiment.POSITIVE)),
                                group().avg("sentiment.overallSentiment").as("avgPositivePolarity")).as("positivePolarity")
                        .and(match(Criteria.where("sentiment.sentiment").is(Sentiment.NEGATIVE)),
                                group().avg("sentiment.overallSentiment").as("avgNegativePolarity")).as("negativePolarity"),

                project()
                        .and("counts.totalAnalyses").arrayElementAt(0).as("totalAnalyses")
                        .and("lastHour.lastHourAnalyses").arrayElementAt(0).as("lastHourAnalyses")
                        .and("positive.positiveCount").arrayElementAt(0).as("positiveCount")
                        .and("negative.negativeCount").arrayElementAt(0).as("negativeCount")
                        .and("neutral.neutralCount").arrayElementAt(0).as("neutralCount")
                        .and("highCritical.highCriticalCount").arrayElementAt(0).as("highCriticalCount")
                        .and("medium.mediumCount").arrayElementAt(0).as("mediumCount")
                        .and("low.lowCount").arrayElementAt(0).as("lowCount")
                        .and("avgRisk.avgRiskScore").arrayElementAt(0).as("avgRiskScore")
                        .and("cryptos.cryptos").arrayElementAt(0).as("distinctCryptos")
                        .and("cryptoCount.totalCryptoMentions").arrayElementAt(0).as("totalCryptoMentions")
                        .and("positivePolarity.avgPositivePolarity").arrayElementAt(0).as("avgPositivePolarity")
                        .and("negativePolarity.avgNegativePolarity").arrayElementAt(0).as("avgNegativePolarity")
        );

        return mongoTemplate.aggregate(aggregation, "analysis", MetricsAggregationResult.class)
                .getUniqueMappedResult();
    }
}
