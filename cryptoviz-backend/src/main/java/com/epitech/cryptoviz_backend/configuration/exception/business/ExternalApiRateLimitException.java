package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class ExternalApiRateLimitException extends CryptovizException {
    public ExternalApiRateLimitException(String message) {
        super(HttpStatus.TOO_MANY_REQUESTS, message);
    }
}
