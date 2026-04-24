package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.UserDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<UserDocument, String> {

    Optional<UserDocument> findByEmail(String email);

    Optional<UserDocument> findByPseudonym(String pseudonym);

    boolean existsByPseudonym(String username);

    boolean existsByEmail(String email);

    boolean existsById(String userId);

    Optional<UserDocument> findById (String userId);

    Page<UserDocument> findAllByActiveTrue (Pageable pageable);

}

