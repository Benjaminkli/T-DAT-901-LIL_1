package com.epitech.cryptoviz_backend.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;

@Document(collection = "market_data")
@CompoundIndexes({
    @CompoundIndex(name = "symbol_timestamp_idx", def = "{'symbol': 1, 'timestamp': -1}"),
    @CompoundIndex(name = "symbol_interval_timestamp_idx", def = "{'symbol': 1, 'interval': 1, 'timestamp': -1}")
})
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MarketDataDocument {

    @Id
    private String id;

    private String symbol;
    private String interval;

    private Double openPrice;
    private Double highPrice;
    private Double lowPrice;
    private Double closePrice;

    private Double volume;
    private Double quoteVolume;

    private Date timestamp;
    private Date closeTime;
    private Date createdAt;

    private Boolean isClosed;
}
