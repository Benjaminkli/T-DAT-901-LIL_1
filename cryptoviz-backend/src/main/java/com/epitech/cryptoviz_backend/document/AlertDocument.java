package com.epitech.cryptoviz_backend.document;

import com.epitech.cryptoviz_backend.configuration.enums.Sentiment;
import com.epitech.cryptoviz_backend.configuration.enums.UrgencyLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "alerts")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertDocument {

    @Id
    private String id;

    private String alertId;

    private String sourceAnalysisId;
    private String sourceArticleId;

    private List<String> cryptos;
    private String message;
    private Sentiment sentiment;
    private UrgencyLevel urgencyLevel;

    private Long timestamp;
}
