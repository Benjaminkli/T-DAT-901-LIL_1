package com.epitech.cryptoviz_backend.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum MarketDataInterval {
    MINUTE(1, "minute"),
    FIVE_MINUTES(5, "minute"),
    FIFTEEN_MINUTES(15, "minute"),
    HOUR(60, "hour"),
    DAY(1440, "day");

    private final int minutes;
    private final String unit;
}

