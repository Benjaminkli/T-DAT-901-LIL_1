package com.epitech.cryptoviz_backend.document.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Market data response")
public class MarketDataResponse {

    @Schema(description = "Unique identifier", example = "69334e6078eac1047990ac8e")
    private String id;

    @Schema(description = "Crypto symbol", example = "Arbitrum")
    private String symbol;

    @Schema(description = "Time interval", example = "1m")
    private String interval;

    @Schema(description = "Opening price", example = "0.2023")
    private Double openPrice;

    @Schema(description = "Highest price", example = "0.2024")
    private Double highPrice;

    @Schema(description = "Lowest price", example = "0.2022")
    private Double lowPrice;

    @Schema(description = "Closing price", example = "0.2022")
    private Double closePrice;

    @Schema(description = "Trading volume", example = "7414")
    private Double volume;

    @Schema(description = "Quote volume", example = "1500.06993")
    private Double quoteVolume;

    @Schema(description = "Timestamp of the data point")
    private Date timestamp;

    @Schema(description = "Close time of the interval")
    private Date closeTime;

    @Schema(description = "Creation time")
    private Date createdAt;

    @Schema(description = "Whether the candle is closed", example = "true")
    private Boolean isClosed;

    @Schema(description = "Price change percentage", example = "2.5")
    private Double priceChangePercent;

    public Double getPriceChangePercent() {
        if (openPrice != null && closePrice != null && openPrice != 0) {
            return ((closePrice - openPrice) / openPrice) * 100;
        }
        return null;
    }
}

