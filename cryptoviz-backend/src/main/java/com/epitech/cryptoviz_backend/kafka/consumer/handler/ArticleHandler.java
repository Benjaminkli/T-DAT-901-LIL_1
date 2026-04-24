package com.epitech.cryptoviz_backend.kafka.consumer.handler;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.mapper.ArticleMapper;
import com.epitech.cryptoviz_backend.service.event.WebSocketEventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ArticleHandler {

    private final WebSocketEventPublisher eventPublisher;
    private final ArticleMapper articleMapper;

    public void newArticleHandler(ArticleDocument article) {
        eventPublisher.publishArticle(articleMapper.toBo(article));
    }
}
