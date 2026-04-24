package com.epitech.cryptoviz_backend.mapper;

import com.epitech.cryptoviz_backend.document.UserDocument;
import com.epitech.cryptoviz_backend.document.bo.UserBo;
import com.epitech.cryptoviz_backend.document.dto.SignupRequest;
import com.epitech.cryptoviz_backend.document.dto.UpdateUserRequest;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true)
    UserDocument toDocument(SignupRequest request);

    UserBo toBo(UserDocument document);

    UserDocument updateDocumentFromDto(UpdateUserRequest request, @MappingTarget UserDocument document);


}

