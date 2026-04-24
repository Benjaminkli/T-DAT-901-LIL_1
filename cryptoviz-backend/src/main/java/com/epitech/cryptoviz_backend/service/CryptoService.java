package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.configuration.exception.business.CryptoPriceNotFoundException;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.AnalysisBo;
import com.epitech.cryptoviz_backend.document.bo.CryptoBo;
import com.epitech.cryptoviz_backend.document.dto.AnalysisWithArticleInfo;
import com.epitech.cryptoviz_backend.document.dto.HourlyPriceData;
import com.epitech.cryptoviz_backend.mapper.AnalysisMapper;
import com.epitech.cryptoviz_backend.service.external.CryptoPriceService;
import com.epitech.cryptoviz_backend.service.external.dto.MarketChartResponse;
import com.epitech.cryptoviz_backend.service.external.dto.PriceData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static java.util.Objects.isNull;

@Service
@RequiredArgsConstructor
@Slf4j
public class CryptoService {

    private final CryptoPriceService cryptoPriceService;
    private final ArticleService articleService;
    private final AnalysisService analysisService;
    private final AnalysisMapper analysisMapper;

    @Cacheable(value = "cryptoInfo", key = "#crypto", cacheManager = "redisShortExpirationCacheManager")
    public CryptoBo getCryptoInfo(String crypto) {
        final AnalysisDocument document = analysisService.findLatestByCrypto(crypto);
        final CryptoBo cryptoBo = analysisMapper.toCryptoBo(document, crypto);

        final PriceData priceData = cryptoPriceService
                .getCurrentPrice(crypto)
                .getData(crypto);

        if (isNull(priceData)) {
            String message = String.format("Crypto: %s not found", crypto);
            throw new CryptoPriceNotFoundException(message);
        }

        return cryptoBo;
    }

    @Cacheable(value = "allCryptos", key = "'all'", cacheManager = "redisMediumExpirationCacheManager")
    public Set<String> getAllCryptos() {
        final Set<AnalysisBo> analysisDocuments = analysisService.getAllAnalysis();
        return analysisDocuments
                .stream()
                .flatMap(analysis -> analysis.cryptos().getEntities().stream())
                .collect(Collectors.toSet());


    }
}
