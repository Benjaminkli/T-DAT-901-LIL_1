package com.epitech.cryptoviz_backend.document.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ArticleParams {

    private String source;
    private String search;
    private Long startDate;
    private Long endDate;
}
