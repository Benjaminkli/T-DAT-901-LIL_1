package com.epitech.cryptoviz_backend.document.bo;


import java.util.List;
import java.util.Map;


public record ArticleBo(
        String articleId,
        String source,
        String canonicalUrl,
        String url,
        String title,
        String summary,
        String content,
        List<String> authors,
        List<String> categories,
        List<String> tags,
        List<String> tickers,
        List<String> images,
        Long publishedAt,
        Long fetchedAt,
        String contentHash,
        Map<String, String> metadata
) {
}
