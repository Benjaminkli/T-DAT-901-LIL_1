package com.epitech.cryptoviz_backend.mapper;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.ArticleDocument;
import com.epitech.cryptoviz_backend.document.bo.AnalysisBo;
import com.epitech.cryptoviz_backend.document.bo.CryptoBo;
import com.epitech.cryptoviz_backend.document.dto.AnalysisWithArticleInfo;
import com.epitech.cryptoviz_backend.document.dto.CryptoEntityResult;
import org.mapstruct.Context;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;


@Mapper(componentModel = "spring", uses = {ArticleMapper.class})
public interface AnalysisMapper {

    AnalysisBo toBo(AnalysisDocument analysisDocument);

    @Mapping(target = "cryptos", source = ".", qualifiedByName = "filterEntities")
    CryptoBo toCryptoBo(AnalysisDocument analysisDocument, @Context String crypto);

    @Named("filterEntities")
    default CryptoEntityResult filterEntities(AnalysisDocument doc, @Context String crypto) {
        CryptoEntityResult result = CryptoEntityResult.builder().build();

        if (doc.getCryptos() != null && doc.getCryptos().getEntities() != null) {
            result.setEntities(
                    doc.getCryptos()
                            .getEntities()
                            .stream()
                            .filter(e -> e.equalsIgnoreCase(crypto))
                            .distinct()
                            .toList()
            );
        }

        return result;
    }
}
