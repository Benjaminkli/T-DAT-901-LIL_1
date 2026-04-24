package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class InvalidCredentialsException extends CryptovizException {
    public InvalidCredentialsException(String message) {
        super(HttpStatus.UNAUTHORIZED, message);
    }
}

