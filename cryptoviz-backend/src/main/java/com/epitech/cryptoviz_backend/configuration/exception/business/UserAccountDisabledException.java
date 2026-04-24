package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class UserAccountDisabledException extends CryptovizException {

    public UserAccountDisabledException(String message) {
        super(HttpStatus.UNAUTHORIZED, message);
    }
}
