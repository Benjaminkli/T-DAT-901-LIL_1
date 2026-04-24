package com.epitech.cryptoviz_backend.unit.analysis;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.repository.AnalysisRepository;
import com.epitech.cryptoviz_backend.service.AnalysisService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class AnalysisServiceTest {

    @Mock
    private AnalysisRepository analysisRepository;

    @InjectMocks
    private AnalysisService analysisService;

    @Test
    void findLatestByCrypto_shouldReturnLatestAnalysis() {
        // Given
        String crypto = "BTC";
        AnalysisDocument analysis1 = AnalysisDocument.builder()
                .analysisId("1")
                .timestamp(1000L)
                .cryptos(CryptoEntityResult.builder().entities(List.of("BTC")).build())
                .build();
        AnalysisDocument analysis2 = AnalysisDocument.builder()
                .analysisId("2")
                .timestamp(2000L)
                .cryptos(CryptoEntityResult.builder().entities(List.of("BTC")).build())
                .build();

        when(analysisRepository.findAllByCryptos_EntitiesContaining(crypto))
                .thenReturn(List.of(analysis1, analysis2));

        // When
        AnalysisDocument result = analysisService.findLatestByCrypto(crypto);

        // Then
        assertNotNull(result);
        assertEquals("2", result.getAnalysisId());
        assertEquals(2000L, result.getTimestamp());
    }

    @Test
    void findLatestByCrypto_shouldThrowException_whenNoAnalysisFound() {
        // Given
        String crypto = "BTC";
        when(analysisRepository.findAllByCryptos_EntitiesContaining(crypto))
                .thenReturn(List.of());

        // When & Then
        assertThrows(CryptovizException.class,
                () -> analysisService.findLatestByCrypto(crypto));
    }
}
