package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class UserNotFoundException extends CryptovizException {
    public UserNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }
}

