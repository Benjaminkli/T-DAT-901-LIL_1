package com.epitech.cryptoviz_backend.document.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HourlyPriceData {
    private Long timestamp;
    private Double price;
    private Double marketCap;
    private Double volume;
}

