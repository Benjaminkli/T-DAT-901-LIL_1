package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.AnalysisBo;
import com.epitech.cryptoviz_backend.service.AnalysisService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedResourcesAssembler;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.http.MediaType;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@ControllerAdvice
@Validated
@Slf4j
@RequestMapping(value = "/analysis", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class AnalysisController {

    private final AnalysisService analysisService;

    @Operation(summary = "Get analysis by article id")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @ApiResponse(responseCode = "204", description = "No content")
    @GetMapping("/paginate/{articleId}")
    public PagedModel<EntityModel<AnalysisBo>> paginateByArticleId(
            Pageable pageable,
            PagedResourcesAssembler<AnalysisBo> assembler,
            @PathVariable @NotNull String articleId
    ) {
        Page<AnalysisBo> page = analysisService.paginateByArticleId(pageable, articleId);
        return assembler.toModel(page);
    }

}
