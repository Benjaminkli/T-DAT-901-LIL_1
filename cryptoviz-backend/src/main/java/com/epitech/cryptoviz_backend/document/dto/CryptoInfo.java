package com.epitech.cryptoviz_backend.document.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CryptoInfo {
    private Long startOfDay;
    private Long endOfDay;
    private List<AnalysisWithArticleInfo> analyses;
    private Double dayChangePercent;
}

