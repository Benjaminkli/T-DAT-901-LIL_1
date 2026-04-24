package com.epitech.cryptoviz_backend.mapper;

import com.epitech.cryptoviz_backend.document.AlertDocument;
import com.epitech.cryptoviz_backend.document.bo.AlertBo;
import org.mapstruct.Mapper;

import java.time.Instant;

@Mapper(componentModel = "spring")
public interface AlertMapper {


    default Instant map(Long value) {
        return value != null ? Instant.ofEpochMilli(value) : null;
    }
    default Long map(Instant value) {
        return value != null ? value.toEpochMilli() : null;
    }

    AlertBo documentToBo(AlertDocument document);
}
