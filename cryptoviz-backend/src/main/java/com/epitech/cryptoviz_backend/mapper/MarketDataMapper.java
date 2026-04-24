package com.epitech.cryptoviz_backend.mapper;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.MarketDataDocument;
import com.epitech.cryptoviz_backend.document.dto.AnalysisWithArticleInfo;
import com.epitech.cryptoviz_backend.document.dto.MarketDataResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MarketDataMapper {

    @Mapping(target = "id", expression = "java(document.getTimestamp() != null ? document.getTimestamp().toString() : null)")
    MarketDataResponse toResponse(MarketDataDocument document);

    AnalysisWithArticleInfo convert(AnalysisDocument document);
}

