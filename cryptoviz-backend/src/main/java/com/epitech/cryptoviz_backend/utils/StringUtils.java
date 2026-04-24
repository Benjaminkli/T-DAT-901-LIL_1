package com.epitech.cryptoviz_backend.utils;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class StringUtils {

    public static final String ROLE_PREFIX = "ROLE_";

    public static List<String> splitAndTrimToList(String input) {
        if (input == null || input.isBlank()) {
            return List.of();
        }
        return Stream.of(input.split(","))
                .map(String::trim)
                .toList();
    }

    public static String[] splitAndTrimToArray(String input) {
        if (input == null || input.isBlank()) {
            return new String[0];
        }
        return Stream.of(input.split(","))
                .map(String::trim)
                .toArray(String[]::new);
    }

    public static String buildCustomId(String... parts) {
        if (parts == null || parts.length == 0) return "";
        return Arrays.stream(parts)
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.joining("_"));
    }

    public static String merge(String... parts) {
        if (parts == null || parts.length == 0) return "";
        return Arrays.stream(parts)
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.joining(" "));
    }

    public static boolean equals(String title, String title1) {
        if (title == null && title1 == null) return true;
        if (title == null || title1 == null) return false;
        return title.equals(title1);
    }
}
