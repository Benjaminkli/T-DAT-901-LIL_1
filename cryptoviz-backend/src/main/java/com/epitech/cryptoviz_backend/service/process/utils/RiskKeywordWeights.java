package com.epitech.cryptoviz_backend.service.process.utils;


import java.util.Map;

public final class RiskKeywordWeights {

    private RiskKeywordWeights() {}

    public static final Map<String, Double> KEYWORDS = Map.ofEntries(
            Map.entry("hack", 0.5),
            Map.entry("exploit", 0.4),
            Map.entry("breach", 0.4),
            Map.entry("collapse", 0.5),
            Map.entry("ban", 0.3),
            Map.entry("shutdown", 0.3),
            Map.entry("crash", 0.4),
            Map.entry("rug pull", 0.6),
            Map.entry("scam", 0.5),
            Map.entry("fraud", 0.5),
            Map.entry("malware", 0.4),
            Map.entry("phishing", 0.4)
    );
}