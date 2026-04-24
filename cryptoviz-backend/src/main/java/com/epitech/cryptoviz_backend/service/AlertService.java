package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.configuration.enums.UrgencyLevel;
import com.epitech.cryptoviz_backend.document.AlertDocument;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.AlertBo;
import com.epitech.cryptoviz_backend.mapper.AlertMapper;
import com.epitech.cryptoviz_backend.repository.AlertRepository;
import com.epitech.cryptoviz_backend.service.event.WebSocketEventPublisher;
import com.epitech.cryptoviz_backend.service.utils.AlertUtils;
import com.epitech.cryptoviz_backend.utils.StringUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final AlertMapper alertMapper;
    private final WebSocketEventPublisher webSocketEventPublisher;

    private final Clock clockUTC;

    public Page<AlertBo> paginate(Pageable pageable) {
        Page<AlertDocument> documents = alertRepository.findAll(pageable);
        return documents.map(alertMapper::documentToBo);
    }

    public void createAndSendAlert(ArticleDocument articleDocument, AnalysisDocument analysisDocument) {
        if (analysisDocument.getRisk() != null &&
                (analysisDocument.getRisk().getUrgencyLevel() == UrgencyLevel.HIGH ||
                        analysisDocument.getRisk().getUrgencyLevel() == UrgencyLevel.CRITICAL)) {

            String alertId = "alert";
            AlertDocument doc = alertRepository.save(AlertDocument.builder()
                    .alertId(StringUtils.buildCustomId(articleDocument.getCanonicalUrl(), alertId, UUID.randomUUID().toString()))
                    .sentiment(analysisDocument.getSentiment().getSentiment())
                    .urgencyLevel(analysisDocument.getRisk().getUrgencyLevel())
                    .cryptos(analysisDocument.getCryptos().getEntities())
                    .message(AlertUtils.generateAlertMessage(analysisDocument))
                    .sourceAnalysisId(analysisDocument.getAnalysisId())
                    .sourceArticleId(analysisDocument.getArticleId())
                    .timestamp(ZonedDateTime.now(clockUTC).toEpochSecond())
                    .build());

            sendNotification(alertMapper.documentToBo(doc));
        }
    }

    public List<AlertBo> getLatestAlerts(String articleId, int count) {
        List<AlertDocument> alertDocuments = alertRepository.findBySourceArticleId(articleId);
        return alertDocuments.stream()
                .limit(count)
                .map(alertMapper::documentToBo)
                .toList();
    }

    private void sendNotification(AlertBo bo) {
        webSocketEventPublisher.publishAlert(bo);
    }


}
