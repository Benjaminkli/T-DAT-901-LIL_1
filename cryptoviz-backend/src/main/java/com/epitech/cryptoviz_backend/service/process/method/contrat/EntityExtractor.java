package com.epitech.cryptoviz_backend.service.process.method.contrat;

import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;

import java.util.List;

public interface EntityExtractor {
    CryptoEntityResult extract(String text, List<String> tickers);
}
