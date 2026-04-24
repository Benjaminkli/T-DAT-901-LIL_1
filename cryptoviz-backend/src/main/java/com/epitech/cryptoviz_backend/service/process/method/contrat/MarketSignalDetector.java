package com.epitech.cryptoviz_backend.service.process.method.contrat;

import com.epitech.cryptoviz_backend.document.dto.MarketSignalResult;

public interface MarketSignalDetector {
    MarketSignalResult detect(String text);
}
