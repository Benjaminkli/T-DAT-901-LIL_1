package com.epitech.cryptoviz_backend.configuration.exception.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class ErrorResponse {

    private ErrorEnum type;
    private String message;
    private List<ErrorDetails> details;
}
