package com.epitech.cryptoviz_backend.document.bo;

import java.util.Date;

public record UserBo(
        String id,
        String pseudonym,
        String email,
        String role,
        boolean active,
        Date createdAt
){
    
}

