package com.epitech.cryptoviz_backend.service.external;

import com.epitech.cryptoviz_backend.service.external.dto.CryptoPriceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import static com.epitech.cryptoviz_backend.utils.CryptoUtils.mapSymbolToId;

@Service
@RequiredArgsConstructor
public class CryptoPriceService {

    private static final String CRYPTO_API = "https://api.coingecko.com/api/v3/simple/price?ids={crypto}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true";

    private final RestTemplate restTemplate;

    @Cacheable(
            cacheManager = "redisShortExpirationCacheManager",
            cacheNames = "cryptoPrice",
            key = "#crypto"
    )
    public CryptoPriceResponse getCurrentPrice(String crypto) {
        String cryptoId = mapSymbolToId(crypto);
        return restTemplate.getForObject(CRYPTO_API, CryptoPriceResponse.class, cryptoId);
    }
}
