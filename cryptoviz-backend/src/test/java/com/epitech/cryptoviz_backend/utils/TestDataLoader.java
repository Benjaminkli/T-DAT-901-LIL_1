package com.epitech.cryptoviz_backend.utils;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

@Slf4j
public class TestDataLoader {

    private static final ObjectMapper objectMapper = new ObjectMapper();

    public static <T> List<T> loadFromFile(final String filename, Class<T> clazz) {
        try {
            InputStream inputStream = new ClassPathResource("samples/" + filename).getInputStream();
            return objectMapper.readValue(
                    inputStream,
                    objectMapper.getTypeFactory().constructCollectionType(List.class, clazz)
            );
        } catch (IOException e) {
            log.error("Failed to load test data from file: {}", filename, e);
            throw new RuntimeException(e);
        }
    }

}

