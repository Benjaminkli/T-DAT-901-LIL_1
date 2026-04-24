package com.epitech.cryptoviz_backend.utils;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import cryptoviz.Article;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@Slf4j
public class LogUtils {

    public static void logArticleChanges(ArticleDocument existing, Article avro) {
        StringBuilder changes = new StringBuilder("Article updated but analysis disabled - Changes detected:\n");
        changes.append(String.format("  - Article ID: %s\n", avro.getArticleId()));

        if (!ObjectUtils.isContentHashEqual(existing.getContentHash(), avro.getContentHash())) {
            changes.append(String.format("  - Content Hash: [%s] -> [%s]\n",
                    existing.getContentHash(), avro.getContentHash()));
        }

        if (!Objects.equals(existing.getArticleId(), avro.getArticleId())) {
            changes.append(String.format("  - Article ID: [%s] -> [%s]\n",
                    existing.getArticleId(), avro.getArticleId()));
        }

        String avroSource = avro.getSource() != null ? avro.getSource().toString() : null;
        if (!Objects.equals(existing.getSource(), avroSource)) {
            changes.append(String.format("  - Source: [%s] -> [%s]\n",
                    existing.getSource(), avroSource));
        }

        String avroCanonicalUrl = avro.getCanonicalUrl() != null ? avro.getCanonicalUrl() : null;
        if (!Objects.equals(existing.getCanonicalUrl(), avroCanonicalUrl)) {
            changes.append(String.format("  - Canonical URL: [%s] -> [%s]\n",
                    existing.getCanonicalUrl(), avroCanonicalUrl));
        }

        if (!Objects.equals(existing.getUrl(), avro.getUrl())) {
            changes.append(String.format("  - URL: [%s] -> [%s]\n",
                    existing.getUrl(), avro.getUrl()));
        }

        if (!Objects.equals(existing.getTitle(), avro.getTitle())) {
            changes.append(String.format("  - Title: [%s] -> [%s]\n",
                    existing.getTitle(), avro.getTitle()));
        }

        String avroSummary = avro.getSummary() != null ? avro.getSummary() : null;
        if (!Objects.equals(existing.getSummary(), avroSummary)) {
            changes.append(String.format("  - Summary: [%d chars] -> [%d chars]\n",
                    existing.getSummary() != null ? existing.getSummary().length() : 0,
                    avroSummary != null ? avroSummary.length() : 0));
        }

        if (!Objects.equals(existing.getContent(), avro.getContent())) {
            changes.append(String.format("  - Content: [%d chars] -> [%d chars]\n",
                    existing.getContent() != null ? existing.getContent().length() : 0,
                    avro.getContent() != null ? avro.getContent().length() : 0));
        }

        if (!areListsEqual(existing.getAuthors(), avro.getAuthors())) {
            changes.append(String.format("  - Authors: %s -> %s\n",
                    existing.getAuthors(), avro.getAuthors()));
        }

        if (!areListsEqual(existing.getCategories(), avro.getCategories())) {
            changes.append(String.format("  - Categories: %s -> %s\n",
                    existing.getCategories(), avro.getCategories()));
        }

        if (!areListsEqual(existing.getTags(), avro.getTags())) {
            changes.append(String.format("  - Tags: %s -> %s\n",
                    existing.getTags(), avro.getTags()));
        }

        if (!areListsEqual(existing.getTickers(), avro.getTickers())) {
            changes.append(String.format("  - Tickers: %s -> %s\n",
                    existing.getTickers(), avro.getTickers()));
        }

        if (!areListsEqual(existing.getImages(), avro.getImages())) {
            changes.append(String.format("  - Images: %s -> %s\n",
                    existing.getImages(), avro.getImages()));
        }

        if (!Objects.equals(existing.getPublishedAt(), avro.getPublishedAt())) {
            changes.append(String.format("  - Published At: [%s] -> [%s]\n",
                    existing.getPublishedAt(), avro.getPublishedAt()));
        }

        if (!Objects.equals(existing.getFetchedAt(), avro.getFetchedAt())) {
            changes.append(String.format("  - Fetched At: [%s] -> [%s]\n",
                    existing.getFetchedAt(), avro.getFetchedAt()));
        }

        if (!areMetadataEqual(existing.getMetadata(), avro.getMetadata())) {
            changes.append(String.format("  - Metadata: %s -> %s\n",
                    existing.getMetadata(), avro.getMetadata()));
        }

        log.warn(changes.toString());
    }

    private static boolean areListsEqual(List<String> list1, List<String> list2) {
        if (list1 == null && list2 == null) return true;
        if (list1 == null || list2 == null) return false;
        if (list1.size() != list2.size()) return false;

        for (int i = 0; i < list1.size(); i++) {
            if (!Objects.equals(list1.get(i), list2.get(i))) {
                return false;
            }
        }
        return true;
    }

    private static boolean areMetadataEqual(Map<String, String> map1, Map<String, String> map2) {
        if (map1 == null && map2 == null) return true;
        if (map1 == null || map2 == null) return false;
        if (map1.size() != map2.size()) return false;

        for (Map.Entry<String, String> entry : map1.entrySet()) {
            String key = entry.getKey();
            String value1 = entry.getValue();
            String value2 = map2.get(key);
            if (!Objects.equals(value1, value2)) {
                return false;
            }
        }
        return true;
    }
}