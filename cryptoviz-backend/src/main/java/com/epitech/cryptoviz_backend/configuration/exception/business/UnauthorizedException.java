package com.epitech.cryptoviz_backend.configuration.exception.business;

public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
