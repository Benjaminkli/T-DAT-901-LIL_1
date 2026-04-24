package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.MetricsBo;
import com.epitech.cryptoviz_backend.service.MetricsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.http.MediaType.APPLICATION_JSON_VALUE;
import static org.springframework.http.ResponseEntity.ok;

@RestController
@ControllerAdvice
@RequiredArgsConstructor
@Slf4j
@RequestMapping(path = "/metrics", produces = APPLICATION_JSON_VALUE)
@Validated
public class MetricsController {

    private final MetricsService metricsService;

    @Operation(summary = "Get current metrics")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping
    public ResponseEntity<MetricsBo> getMetrics() {
        return ok(metricsService.calculateMetrics());
    }

}
