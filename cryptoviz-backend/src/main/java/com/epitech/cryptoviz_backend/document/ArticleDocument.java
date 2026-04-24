package com.epitech.cryptoviz_backend.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.Map;

@Document(collection = "articles")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ArticleDocument {

    @Id
    private String id;

    private String articleId;

    private String source;
    private String canonicalUrl;
    private String url;
    private String title;
    private String summary;
    private String content;

    private List<String> authors;
    private List<String> categories;
    private List<String> tags;
    private List<String> tickers;
    private List<String> images;

    private Long publishedAt;
    private Long fetchedAt;

    private String contentHash;
    private Map<String, String> metadata;
}
