package com.epitech.cryptoviz_backend.configuration.exception.business;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import org.springframework.http.HttpStatus;

public class ArticleNotFoundException extends CryptovizException {

    public ArticleNotFoundException(String articleId) {
        super(HttpStatus.NO_CONTENT, "Article with id " + articleId + " not found");
    }
}
