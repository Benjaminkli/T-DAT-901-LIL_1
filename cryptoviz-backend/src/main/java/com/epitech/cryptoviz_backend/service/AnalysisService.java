package com.epitech.cryptoviz_backend.service;

import com.epitech.cryptoviz_backend.configuration.exception.CryptovizException;
import com.epitech.cryptoviz_backend.configuration.exception.dto.ErrorEnum;
import com.epitech.cryptoviz_backend.document.AnalysisDocument;
import com.epitech.cryptoviz_backend.document.bo.AnalysisBo;
import com.epitech.cryptoviz_backend.mapper.AnalysisMapper;
import com.epitech.cryptoviz_backend.repository.AnalysisRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalysisService {

    private final AnalysisRepository analysisRepository;
    private final AnalysisMapper analysisMapper;

    public Set<AnalysisBo> getAllAnalysis() {
        return analysisRepository.findAll()
                .stream()
                .map(analysisMapper::toBo)
                .collect(Collectors.toSet());
    }

    public Page<AnalysisBo> paginateByArticleId(Pageable page, String articleId) {

        Page<AnalysisBo> analysis = analysisRepository.findAllByArticleId(articleId, page)
                .map(analysisMapper::toBo);

        if (analysis.isEmpty()) {
            throw new CryptovizException(HttpStatus.NO_CONTENT, ErrorEnum.ENTITY_NOT_FOUND.message);
        }

        return analysis;
    }

    @Cacheable(value = "latestAnalysisByCrypto", key = "#crypto", cacheManager = "redisShortExpirationCacheManager")
    public AnalysisDocument findLatestByCrypto(String crypto) {
        List<AnalysisDocument> analyses = analysisRepository.findAllByCryptos_EntitiesContaining(crypto);
        return analyses.stream()
                .max(Comparator.comparing(AnalysisDocument::getTimestamp))
                .orElseThrow(() -> new CryptovizException(HttpStatus.NO_CONTENT, ErrorEnum.ENTITY_NOT_FOUND.message));
    }

    public List<AnalysisDocument> findByArticleId(String articleId) {
        return analysisRepository.findAllByArticleId(articleId);
    }

    public AnalysisBo findLastByArticleId(String articleId) {
        return analysisRepository.findAllByArticleId(articleId).stream()
                .max(Comparator.comparing(AnalysisDocument::getTimestamp))
                .map(analysisMapper::toBo)
                .orElseThrow(() -> new CryptovizException(HttpStatus.NO_CONTENT, ErrorEnum.ENTITY_NOT_FOUND.message));
    }

    public boolean analysisExistForArticle(String articleId) {
        return analysisRepository.existsByArticleId(articleId);
    }

    public List<AnalysisDocument> findByCryptoAndTimestampBetween(String crypto, Long startTimestamp, Long endTimestamp) {
        return analysisRepository.findByCryptoAndTimestampBetween(crypto, startTimestamp, endTimestamp);
    }
}