package com.epitech.cryptoviz_backend.document.bo;

import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;
import com.epitech.cryptoviz_backend.service.external.dto.PriceData;

public record CryptoBo(
        CryptoEntityResult cryptos,
        MarketSignalResult signals
) {
}
