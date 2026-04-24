package com.epitech.cryptoviz_backend.service.external.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriceData {
    private Double usd;

    @JsonProperty("usd_24h_change")
    private Double usd24hChange;

    @JsonProperty("usd_market_cap")
    private Double usdMarketCap;
}
