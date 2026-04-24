package com.epitech.cryptoviz_backend.configuration.exception.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class ErrorDetails {

    private String fieldName;
    private Object rejectedValue;
    private String message;
}
