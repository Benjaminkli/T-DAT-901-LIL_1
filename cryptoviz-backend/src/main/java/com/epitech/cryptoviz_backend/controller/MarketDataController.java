package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.dto.MarketDataResponse;
import com.epitech.cryptoviz_backend.document.dto.MarketDataWithAnalysesResponse;
import com.epitech.cryptoviz_backend.service.MarketDataService;
import com.epitech.cryptoviz_backend.enums.MarketDataInterval;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static org.springframework.http.ResponseEntity.ok;

@RestController
@RequiredArgsConstructor
@RequestMapping(path = "/market-data", produces = MediaType.APPLICATION_JSON_VALUE)
@CrossOrigin
@Validated
@Tag(name = "Market Data", description = "Market data management endpoints")
public class MarketDataController {

    private final MarketDataService marketDataService;

    @Operation(
            summary = "Get market data by crypto symbol",
            description = "Retrieve market data for a specific crypto symbol with optional time filtering",
            security = @SecurityRequirement(name = "cookieAuth")
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successful operation - Returns market data for the symbol"),
            @ApiResponse(responseCode = "401", description = "Unauthorized - Authentication required"),
            @ApiResponse(responseCode = "400", description = "Invalid parameters")
    })
    @GetMapping("/{symbol}")
    public ResponseEntity<MarketDataWithAnalysesResponse> getMarketDataBySymbol(
            @Parameter(description = "Crypto symbol", example = "Arbitrum", required = true)
            @PathVariable String symbol,
            @Parameter(description = "Number of days to fetch data (optional)", example = "7")
            @RequestParam(required = false, defaultValue = "1") Integer days,
            @Parameter(description = "Time interval for data (optional)", example = "MINUTE")
            @RequestParam(required = false, defaultValue = "MINUTE") MarketDataInterval interval
    ) {
        MarketDataWithAnalysesResponse data = marketDataService.getMarketDataBySymbol(symbol, days, interval);
        return ok(data);
    }
}

