package com.epitech.cryptoviz_backend.utils;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class ObjectUtils {

    public static <T> T deepCopy(T source, Class<T> clazz) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            byte[] bytes = mapper.writeValueAsBytes(source);
            return mapper.readValue(bytes, clazz);
        } catch (Exception e) {
            throw new RuntimeException("Error during deep copy", e);
        }
    }

    public static boolean isContentHashEqual(String hash1, String hash2) {
        if (hash1 == null && hash2 == null) return true;
        if (hash1 == null || hash2 == null) return false;
        return hash1.equals(hash2);
    }

}
