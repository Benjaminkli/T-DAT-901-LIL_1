package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class CryptoPriceNotFoundException extends CryptovizException {

    public CryptoPriceNotFoundException(String message) {
        super(HttpStatus.NO_CONTENT, message);
    }
}
