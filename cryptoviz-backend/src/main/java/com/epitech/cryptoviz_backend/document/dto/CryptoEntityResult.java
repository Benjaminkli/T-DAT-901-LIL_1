package com.epitech.cryptoviz_backend.document.dto;

import com.epitech.cryptoviz_backend.service.external.dto.PriceData;
import com.mongodb.lang.Nullable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CryptoEntityResult {
    private List<String> entities;
    private String method;
    private String reasoning;
    private int totalMentions;
    private double avgConfidence;

    @Nullable
    private PriceData currentPrice; // Available only in crypto webservices
}
