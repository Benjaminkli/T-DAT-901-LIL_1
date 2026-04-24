package com.epitech.cryptoviz_backend.mapper;

import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.ArticleBo;


import cryptoviz.Article;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ArticleMapper {

    ArticleDocument avroToDocument(Article avro);

    ArticleBo toBo(ArticleDocument document);

}
