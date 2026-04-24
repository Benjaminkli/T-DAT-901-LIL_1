package com.epitech.cryptoviz_backend.unit.crypto;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.configuration.exception.business.CryptoPriceNotFoundException;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.bo.AnalysisBo;
import com.epitech.cryptoviz_backend.document.bo.CryptoBo;
import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;
import com.epitech.cryptoviz_backend.mapper.AnalysisMapper;
import com.epitech.cryptoviz_backend.service.AnalysisService;
import com.epitech.cryptoviz_backend.service.CryptoService;
import com.epitech.cryptoviz_backend.service.external.CryptoPriceService;
import com.epitech.cryptoviz_backend.service.external.dto.CryptoPriceResponse;
import com.epitech.cryptoviz_backend.service.external.dto.PriceData;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("CryptoService Unit Tests")
class CryptoServiceTest {

    @Mock
    private CryptoPriceService cryptoPriceService;

    @Mock
    private AnalysisService analysisService;

    @Mock
    private AnalysisMapper analysisMapper;

    @InjectMocks
    private CryptoService cryptoService;

    @Test
    @DisplayName("Should return crypto info successfully")
    void shouldReturnCryptoInfoSuccessfully() {
        // Given
        String crypto = "Bitcoin";

        CryptoEntityResult cryptoEntities = CryptoEntityResult.builder()
                .entities(List.of("Bitcoin", "Ethereum"))
                .build();

        SentimentResult sentimentResult = SentimentResult.builder()
                .sentiment(Sentiment.POSITIVE)
                .overallSentiment(0.85)
                .confidence(0.9)
                .build();

        AnalysisDocument analysisDocument = AnalysisDocument.builder()
                .analysisId("analysis-1")
                .articleId("article-1")
                .timestamp(1734000000L)
                .cryptos(cryptoEntities)
                .sentiment(sentimentResult)
                .build();

        MarketSignalResult signalResult = MarketSignalResult.builder().build();

        CryptoBo cryptoBo = new CryptoBo(cryptoEntities, signalResult);

        PriceData priceData = PriceData.builder()
                .usd(90000.0)
                .usd24hChange(2.5)
                .build();

        CryptoPriceResponse priceResponse = new CryptoPriceResponse();
        priceResponse.setCryptos(Map.of(crypto.toLowerCase(), priceData));

        when(analysisService.findLatestByCrypto(crypto)).thenReturn(analysisDocument);
        when(analysisMapper.toCryptoBo(analysisDocument, crypto)).thenReturn(cryptoBo);
        when(cryptoPriceService.getCurrentPrice(crypto)).thenReturn(priceResponse);

        // When
        CryptoBo result = cryptoService.getCryptoInfo(crypto);

        // Then
        assertNotNull(result);
        assertNotNull(result.cryptos());
        assertTrue(result.cryptos().getEntities().contains(crypto));

        verify(analysisService).findLatestByCrypto(crypto);
        verify(analysisMapper).toCryptoBo(analysisDocument, crypto);
        verify(cryptoPriceService).getCurrentPrice(crypto);
    }

    @Test
    @DisplayName("Should return all unique cryptos from analyses")
    void shouldReturnAllUniqueCryptosFromAnalyses() {
        // Given
        CryptoEntityResult cryptos1 = CryptoEntityResult.builder()
                .entities(List.of("Bitcoin", "Ethereum"))
                .build();

        CryptoEntityResult cryptos2 = CryptoEntityResult.builder()
                .entities(List.of("Ethereum", "Cardano"))
                .build();

        CryptoEntityResult cryptos3 = CryptoEntityResult.builder()
                .entities(List.of("Bitcoin", "Solana"))
                .build();

        AnalysisBo analysis1 = new AnalysisBo(
                "analysis-1",
                "article-1",
                null,
                cryptos1,
                null,
                null,
                1734000000L
        );

        AnalysisBo analysis2 = new AnalysisBo(
                "analysis-2",
                "article-2",
                null,
                cryptos2,
                null,
                null,
                1734000100L
        );

        AnalysisBo analysis3 = new AnalysisBo(
                "analysis-3",
                "article-3",
                null,
                cryptos3,
                null,
                null,
                1734000200L
        );

        Set<AnalysisBo> analyses = Set.of(analysis1, analysis2, analysis3);

        when(analysisService.getAllAnalysis()).thenReturn(analyses);

        // When
        Set<String> result = cryptoService.getAllCryptos();

        // Then
        assertNotNull(result);
        assertEquals(4, result.size());
        assertTrue(result.contains("Bitcoin"));
        assertTrue(result.contains("Ethereum"));
        assertTrue(result.contains("Cardano"));
        assertTrue(result.contains("Solana"));

        verify(analysisService).getAllAnalysis();
    }

    @Test
    @DisplayName("Should return empty set when no analyses exist")
    void shouldReturnEmptySetWhenNoAnalysesExist() {
        // Given
        when(analysisService.getAllAnalysis()).thenReturn(Set.of());

        // When
        Set<String> result = cryptoService.getAllCryptos();

        // Then
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(analysisService).getAllAnalysis();
    }

    @Test
    @DisplayName("Should handle analyses with empty crypto entities")
    void shouldHandleAnalysesWithEmptyCryptoEntities() {
        // Given
        CryptoEntityResult emptyCryptos = CryptoEntityResult.builder()
                .entities(List.of())
                .build();

        CryptoEntityResult bitcoinCryptos = CryptoEntityResult.builder()
                .entities(List.of("Bitcoin"))
                .build();

        AnalysisBo analysis1 = new AnalysisBo(
                "analysis-1",
                "article-1",
                null,
                emptyCryptos,
                null,
                null,
                1734000000L
        );

        AnalysisBo analysis2 = new AnalysisBo(
                "analysis-2",
                "article-2",
                null,
                bitcoinCryptos,
                null,
                null,
                1734000100L
        );

        Set<AnalysisBo> analyses = Set.of(analysis1, analysis2);

        when(analysisService.getAllAnalysis()).thenReturn(analyses);

        // When
        Set<String> result = cryptoService.getAllCryptos();

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        assertTrue(result.contains("Bitcoin"));
        verify(analysisService).getAllAnalysis();
    }
}

