package com.epitech.cryptoviz_backend.document.dto.sub;

import com.epitech.cryptoviz_backend.configuration.enums.PriceSignal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketSignal {
    private PriceSignal type; // price_target, percentage_move, volume_spike, etc.
    private String value;
    private double confidence;
    private int position; // position in text
}
