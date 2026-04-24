package com.epitech.cryptoviz_backend.repository;

import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface AnalysisRepository extends MongoRepository<AnalysisDocument, String> {

    Page<AnalysisDocument> findAllByArticleId(String articleId, Pageable pageable);

    List<AnalysisDocument> findAllByArticleId(String articleId);

    List<AnalysisDocument> findAllByCryptos_EntitiesContaining(String crypto);

    boolean existsByArticleId(String articleId);

    /**
     * Récupère toutes les analyses pour une crypto donnée dans une plage de timestamps
     * @param crypto le symbole de la crypto
     * @param startTimestamp timestamp de début (en secondes)
     * @param endTimestamp timestamp de fin (en secondes)
     * @return liste des analyses dans la période
     */
    @Query("{ 'cryptos.entities': { $regex: ?0, $options: 'i' }, 'timestamp': { $gte: ?1, $lte: ?2 } }")
    List<AnalysisDocument> findByCryptoAndTimestampBetween(String crypto, Long startTimestamp, Long endTimestamp);

}
