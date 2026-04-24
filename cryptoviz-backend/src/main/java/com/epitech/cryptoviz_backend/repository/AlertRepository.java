package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.AlertDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends MongoRepository<AlertDocument, String> {

    List<AlertDocument> findBySourceArticleId(String sourceArticleId);
}
