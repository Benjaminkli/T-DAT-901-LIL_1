package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Date;
import java.util.List;

public interface MarketDataRepository extends MongoRepository<MarketDataDocument, String> {

    List<MarketDataDocument> findBySymbol(String symbol);

    List<MarketDataDocument> findBySymbolAndTimestampBetween(
        String symbol,
        Date startTimestamp,
        Date endTimestamp
    );

    List<MarketDataDocument> findByTimestampBetween(
        Date startTimestamp,
        Date endTimestamp
    );
}
