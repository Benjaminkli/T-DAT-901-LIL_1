package com.epitech.cryptoviz_backend.document;


import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;
import com.epitech.cryptoviz_backend.document.dto.RiskAssessmentResult;
import com.epitech.cryptoviz_backend.document.dto.SentimentResult;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "analysis")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalysisDocument {

    @Id
    private String id;

    private String analysisId;
    private String articleId;

    private SentimentResult sentiment;
    private CryptoEntityResult cryptos;
    private MarketSignalResult signals;
    private RiskAssessmentResult risk;
    private Long timestamp;
}
