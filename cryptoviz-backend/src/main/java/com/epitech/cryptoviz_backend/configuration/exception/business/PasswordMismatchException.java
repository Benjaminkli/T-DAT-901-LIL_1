package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class PasswordMismatchException extends CryptovizException {
    public PasswordMismatchException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}

