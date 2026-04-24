package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.AlertBo;
import com.epitech.cryptoviz_backend.service.AlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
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
@Slf4j
@RequiredArgsConstructor
@RequestMapping(value = "alerts", produces = MediaType.APPLICATION_JSON_VALUE)
@CrossOrigin
@Validated
public class AlertController {

    private final AlertService marketAlertService;

    @Operation(summary = "Get paginated list of alerts")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping
    public PagedModel<EntityModel<AlertBo>> paginate(
            Pageable pageable,
            PagedResourcesAssembler<AlertBo> assembler
    ) {
        Page<AlertBo> page = marketAlertService.paginate(pageable);
        return assembler.toModel(page);
    }


}
