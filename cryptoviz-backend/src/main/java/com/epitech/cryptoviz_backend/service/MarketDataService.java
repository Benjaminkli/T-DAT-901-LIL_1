package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import com.epitech.cryptoviz_backend.document.dto.AnalysisWithArticleInfo;
import com.epitech.cryptoviz_backend.document.dto.MarketDataResponse;
import com.epitech.cryptoviz_backend.document.dto.MarketDataWithAnalysesResponse;
import com.epitech.cryptoviz_backend.enums.MarketDataInterval;
import com.epitech.cryptoviz_backend.mapper.MarketDataMapper;
import com.epitech.cryptoviz_backend.repository.AnalysisRepository;
import com.epitech.cryptoviz_backend.repository.MarketDataRepository;
import com.epitech.cryptoviz_backend.repository.MarketDataRepositoryCustomImpl;
import com.epitech.cryptoviz_backend.service.cache.MarketDataCacheService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MarketDataService {

    private final MarketDataRepositoryCustomImpl marketDataRepositoryCustom;
    private final MarketDataRepository marketDataRepository;
    private final MarketDataMapper marketDataMapper;
    private final AnalysisRepository analysisRepository;
    private final MarketDataCacheService marketDataCacheService;

    public MarketDataWithAnalysesResponse getMarketDataBySymbol(String symbol, Integer days, MarketDataInterval interval) {
        log.info("Fetching aggregated market data for symbol: {}, days: {}, interval: {}", symbol, days, interval);

        ZonedDateTime now = ZonedDateTime.now(ZoneId.of("UTC"));
        ZonedDateTime startZdt = now.minusDays(days);
        ZonedDateTime endZdt = now;

        Date start = Date.from(startZdt.toInstant());
        Date end = Date.from(endZdt.toInstant());

        Long startTimestamp = start.getTime();
        Long endTimestamp = end.getTime();

        List<MarketDataResponse> aggregatedData = marketDataRepositoryCustom
                .getAggregatedData(symbol, start, end, interval);

        List<MarketDataResponse> marketData = new ArrayList<>(aggregatedData);
        MarketDataDocument cachedData = marketDataCacheService.getLatestMarketData(symbol);
        if (cachedData != null) {
            log.info("Adding cached market data for symbol: {}", symbol);
            MarketDataResponse cachedResponse = marketDataMapper.toResponse(cachedData);
            marketData.add(cachedResponse);
        }

        Long startTimestampSeconds = startTimestamp / 1000;
        Long endTimestampSeconds = endTimestamp / 1000;

        log.info("Searching for analyses - symbol: {}, startTimestamp: {} (seconds), endTimestamp: {} (seconds)",
                 symbol, startTimestampSeconds, endTimestampSeconds);
        List<AnalysisDocument> analysisDocuments = analysisRepository
                .findByCryptoAndTimestampBetween(symbol, startTimestampSeconds, endTimestampSeconds);
        log.info("Found {} analyses for symbol {}", analysisDocuments.size(), symbol);

        List<AnalysisWithArticleInfo> analyses = analysisDocuments.stream()
                .map(marketDataMapper::convert)
                .toList();

        return MarketDataWithAnalysesResponse.builder()
                .marketData(marketData)
                .analyses(analyses)
                .build();
    }

    public MarketDataDocument save(MarketDataDocument document) {
        return marketDataRepository.save(document);
    }
}
