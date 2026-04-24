package com.epitech.cryptoviz_backend.document.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Market data with analyses response")
public class MarketDataWithAnalysesResponse {

    @Schema(description = "Market data for the period")
    private List<MarketDataResponse> marketData;

    @Schema(description = "Analyses for the crypto during the period")
    private List<AnalysisWithArticleInfo> analyses;
}
