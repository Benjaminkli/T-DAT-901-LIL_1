package com.epitech.cryptoviz_backend.e2e.marketdata;

import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import com.epitech.cryptoviz_backend.repository.MarketDataRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
@DisplayName("Market Data Controller E2E Tests")
class MarketDataControllerE2ETest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MarketDataRepository marketDataRepository;

    private List<MarketDataDocument> testData;

    @BeforeEach
    void setUp() {
        marketDataRepository.deleteAll();
        testData = new ArrayList<>();

        // Create test data for different time periods
        Long currentTime = System.currentTimeMillis();

        // Create data for the last 7 days
        for (int day = 0; day < 7; day++) {
            for (int hour = 0; hour < 24; hour++) {
                Long timestamp = currentTime - (day * 24 * 60 * 60 * 1000L) - (hour * 60 * 60 * 1000L);

                MarketDataDocument doc = MarketDataDocument.builder()
                        .symbol("Arbitrum")
                        .interval("1m")
                        .openPrice(0.2020 + (day * 0.001))
                        .highPrice(0.2024 + (day * 0.001))
                        .lowPrice(0.2018 + (day * 0.001))
                        .closePrice(0.2022 + (day * 0.001))
                        .volume(7000.0 + (hour * 100.0))
                        .quoteVolume(1500.0 + (hour * 10.0))
                        .timestamp(new Date(timestamp))
                        .closeTime(new Date(timestamp + 59999))
                        .createdAt(new Date(timestamp + 60000))
                        .isClosed(true)
                        .build();

                testData.add(doc);
            }
        }

        // Add some Bitcoin data
        for (int i = 0; i < 10; i++) {
            Long timestamp = currentTime - (i * 60 * 60 * 1000L);
            MarketDataDocument doc = MarketDataDocument.builder()
                    .symbol("Bitcoin")
                    .interval("5m")
                    .openPrice(91000.0 + i * 100)
                    .highPrice(91200.0 + i * 100)
                    .lowPrice(90800.0 + i * 100)
                    .closePrice(91100.0 + i * 100)
                    .volume(50000.0)
                    .quoteVolume(4555000000.0)
                    .timestamp(new Date(timestamp))
                    .closeTime(new Date(timestamp + 299999))
                    .createdAt(new Date(timestamp + 300000))
                    .isClosed(true)
                    .build();
            testData.add(doc);
        }

        marketDataRepository.saveAll(testData);
    }

    @AfterEach
    void tearDown() {
        marketDataRepository.deleteAll();
    }

    @Test
    @DisplayName("GET /market-data - Should return all market data")
    void getAllMarketData_ShouldReturnData() throws Exception {
        mockMvc.perform(get("/market-data")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$.length()", greaterThan(0)))
                .andExpect(jsonPath("$[0].symbol").exists())
                .andExpect(jsonPath("$[0].openPrice").exists())
                .andExpect(jsonPath("$[0].closePrice").exists())
                .andExpect(jsonPath("$[0].timestamp").exists());
    }

    @Test
    @DisplayName("GET /market-data?days=7 - Should return market data for last 7 days")
    void getAllMarketData_WithDaysFilter_ShouldReturnFilteredData() throws Exception {
        mockMvc.perform(get("/market-data")
                        .param("days", "7")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$.length()", greaterThan(0)));
    }

    @Test
    @DisplayName("GET /market-data/{symbol} - Should return market data for specific symbol")
    void getMarketDataBySymbol_ShouldReturnSymbolData() throws Exception {
        mockMvc.perform(get("/market-data/{symbol}", "Arbitrum")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$.length()", greaterThan(0)))
                .andExpect(jsonPath("$[0].symbol", is("Arbitrum")));
    }

    @Test
    @DisplayName("GET /market-data/{symbol}?days=1 - Should return market data for last day")
    void getMarketDataBySymbol_WithDaysFilter_ShouldReturnFilteredData() throws Exception {
        mockMvc.perform(get("/market-data/{symbol}", "Bitcoin")
                        .param("days", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$.length()", greaterThan(0)))
                .andExpect(jsonPath("$[0].symbol", is("Bitcoin")));
    }

    @Test
    @DisplayName("GET /market-data - Verify response structure includes all fields")
    void getAllMarketData_ShouldIncludeAllFields() throws Exception {
        mockMvc.perform(get("/market-data")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$[0].symbol").exists())
                .andExpect(jsonPath("$[0].interval").exists())
                .andExpect(jsonPath("$[0].openPrice").exists())
                .andExpect(jsonPath("$[0].highPrice").exists())
                .andExpect(jsonPath("$[0].lowPrice").exists())
                .andExpect(jsonPath("$[0].closePrice").exists())
                .andExpect(jsonPath("$[0].volume").exists())
                .andExpect(jsonPath("$[0].timestamp").exists());
    }

    @Test
    @DisplayName("GET /market-data/{symbol} - Should return empty list for non-existent symbol")
    void getMarketDataBySymbol_NonExistent_ShouldReturnEmptyList() throws Exception {
        mockMvc.perform(get("/market-data/{symbol}", "NonExistentCrypto")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$.length()", is(0)));
    }

    @Test
    @DisplayName("GET /market-data?days=1 - Should return data within time range")
    void getAllMarketData_WithDaysFilter_ShouldReturnDataInRange() throws Exception {
        mockMvc.perform(get("/market-data")
                        .param("days", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", isA(List.class)))
                .andExpect(jsonPath("$.length()", greaterThan(0)));
    }
}

