package com.epitech.cryptoviz_backend.configuration.exception.dto;

public enum ErrorEnum {
    USER_ACCOUNT_DISABLED("User account disabled"),
    ADMIN_EXCEPTION("Admin exception"),
    ENTITY_NOT_FOUND("Entity not found"),
    BAD_CREDENTIALS("Bad credentials"),
    BAD_REQUEST("Bad request"),
    VALIDATION_FAILED("Validation failed"),
    METHOD_NOT_ALLOWED("Method not allowed"),
    NOT_FOUND("Not found");

    public final String message;

    ErrorEnum(String message) {
        this.message = message;
    }
}