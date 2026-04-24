package com.epitech.cryptoviz_backend.service.external.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class MarketChartResponse {

    @JsonProperty("prices")
    private List<List<Double>> prices; // [[timestamp, price], [timestamp, price], ...]

    @JsonProperty("market_caps")
    private List<List<Double>> marketCaps;

    @JsonProperty("total_volumes")
    private List<List<Double>> totalVolumes;
}
