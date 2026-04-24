package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.dto.MarketDataResponse;
import com.epitech.cryptoviz_backend.enums.MarketDataInterval;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Repository;

import java.util.Date;
import java.util.List;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

@Repository
public class MarketDataRepositoryCustomImpl {

    private final MongoTemplate mongoTemplate;

    public MarketDataRepositoryCustomImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public List<MarketDataResponse> getAggregatedData(
            String symbol,
            Date start,
            Date end,
            MarketDataInterval interval
    ) {
        MatchOperation match = match(
                Criteria.where("symbol").is(symbol)
                        .and("timestamp").gte(start).lte(end)
        );

        SortOperation sortByTimestamp = sort(Sort.by(Sort.Direction.ASC, "timestamp"));

        ProjectionOperation project = project()
                .and("symbol").as("symbol")
                .and("timestamp").as("timestamp")
                .and("openPrice").as("openPrice")
                .and("closePrice").as("closePrice")
                .and("highPrice").as("highPrice")
                .and("lowPrice").as("lowPrice")
                .and("volume").as("volume")
                .andExpression("{ $dateTrunc: { date: '$timestamp', unit: '"
                        + interval.getUnit() + "', binSize: "
                        + interval.getMinutes() + " } }")
                .as("truncatedTimestamp");

        GroupOperation group = group("truncatedTimestamp")
                .first("symbol").as("symbol")
                .first("truncatedTimestamp").as("timestamp")
                .first("openPrice").as("openPrice")
                .last("closePrice").as("closePrice")
                .max("highPrice").as("highPrice")
                .min("lowPrice").as("lowPrice")
                .sum("volume").as("volume");

        SortOperation sortFinal = sort(Sort.by(Sort.Direction.ASC, "timestamp"));

        Aggregation aggregation = newAggregation(
                match,
                sortByTimestamp,
                project,
                group,
                sortFinal
        );

        return mongoTemplate
                .aggregate(aggregation, "market_data", MarketDataResponse.class)
                .getMappedResults();
    }
}
