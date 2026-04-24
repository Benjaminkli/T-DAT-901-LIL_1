package com.epitech.cryptoviz_backend.document.dto;

import com.epitech.cryptoviz_backend.document.dto.sub.MarketSignal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketSignalResult {
    private List<MarketSignal> signals;
    private int totalSignals;
    private double avgConfidence;
}
