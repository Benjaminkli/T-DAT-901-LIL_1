package com.epitech.cryptoviz_backend.service.process.utils;

import java.util.regex.Pattern;

public class MarketSignalPatterns {

    private MarketSignalPatterns() {}

    // Ex: "BTC to $50,000", "target $2500"
    public static final Pattern PRICE_TARGET = Pattern.compile(
            "(?:target|to)\\s*\\$?([0-9]+(?:\\.[0-9]{1,2})?)",
            Pattern.CASE_INSENSITIVE
    );

    // Ex: "up 10%", "down 25%", "increase of 5%"
    public static final Pattern PERCENTAGE_MOVE = Pattern.compile(
            "(?:up|down|increase|drop)\\s*([0-9]+(?:\\.[0-9]{1,2})?)%",
            Pattern.CASE_INSENSITIVE
    );

    // Ex: "volume spiked", "trading volume doubled"
    public static final Pattern VOLUME_SPIKE = Pattern.compile(
            "(?:volume\\s*(?:spike|surge|jump|double))",
            Pattern.CASE_INSENSITIVE
    );
}
