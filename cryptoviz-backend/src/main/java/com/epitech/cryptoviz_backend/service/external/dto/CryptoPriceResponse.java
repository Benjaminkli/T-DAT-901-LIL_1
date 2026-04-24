package com.epitech.cryptoviz_backend.service.external.dto;

import com.fasterxml.jackson.annotation.JsonAnySetter;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashMap;
import java.util.Map;

import static com.epitech.cryptoviz_backend.utils.CryptoUtils.mapSymbolToId;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class CryptoPriceResponse {

    private Map<String, PriceData> cryptos = new HashMap<>();

    @JsonAnySetter
    public void setCryptoData(String key, PriceData value) {
        cryptos.put(key, value);
    }

    public PriceData getData(String crypto) {
        String cryptoId = mapSymbolToId(crypto);
        return cryptos.get(cryptoId);
    }
}