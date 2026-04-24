package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.ArticleBo;
import com.epitech.cryptoviz_backend.document.dto.ArticleParams;
import com.epitech.cryptoviz_backend.mapper.ArticleMapper;
import com.epitech.cryptoviz_backend.service.ArticleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PagedResourcesAssembler;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

import static org.springframework.data.domain.Sort.Direction.DESC;
import static org.springframework.web.servlet.function.ServerResponse.ok;

@RestController
@ControllerAdvice
@Slf4j
@RequiredArgsConstructor
@RequestMapping(value = "/articles", produces = MediaType.APPLICATION_JSON_VALUE)
@CrossOrigin
@Validated
public class ArticleController {

    private final ArticleService articleService;
    private final ArticleMapper articleMapper;

    @Operation(summary = "Get paginated list of articles",
               description = "Filter by publishedAt. Default sort is publishedAt desc.")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping
    public PagedModel<EntityModel<ArticleBo>> paginate(
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long startDate,
            @RequestParam(required = false) Long endDate,
            Pageable pageable,
            PagedResourcesAssembler<ArticleBo> assembler)
    {
        Page<ArticleBo> page = articleService.paginate(pageable, new ArticleParams(source, search, startDate, endDate));
        return assembler.toModel(page);
    }

    @Operation(summary = "Get article by its id")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @ApiResponse(responseCode = "204", description = "Article not found")
    @GetMapping("/{articleId}")
    public ResponseEntity<ArticleBo> getArticleById(@PathVariable String articleId) {
        return ResponseEntity.ok(articleMapper.toBo(articleService.findByArticleIdOrThrow(articleId)));
    }

    @Secured("ROLE_ADMIN")
    @Operation(summary = "Initiate analysis for a list of articles", description = "Initiate analysis for the provided list of article IDs. If 'force' is true, re-analyze even if already analyzed.")
    @ApiResponse(responseCode = "200", description = "Analysis initiated")
    @PostMapping("/init-analysis")
    public ResponseEntity<String> initAnalyse(
            @RequestBody List<String> articleIds,
            @RequestParam(defaultValue = "false") boolean force)
    {
        articleService.initAnalysis(articleIds, force);
        return ResponseEntity.ok("Analysis initiated for provided articles.");
    }

    @Operation(summary = "Get all sources from articles")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping("/sources")
    public ResponseEntity<Set<String>> getAllSources() {
        Set<String> sources = articleService.getAllSources();
        return ResponseEntity.ok(sources);
    }
}
