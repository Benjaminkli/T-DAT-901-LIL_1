package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.CryptoBo;
import com.epitech.cryptoviz_backend.document.dto.CryptoInfo;
import com.epitech.cryptoviz_backend.service.CryptoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

import static org.springframework.http.ResponseEntity.ok;

@RestController
@ControllerAdvice
@RequiredArgsConstructor
@RequestMapping(path = "/crypto", produces = MediaType.APPLICATION_JSON_VALUE)
@CrossOrigin
@Validated
public class CryptoController {

    private final CryptoService cryptoService;

    @Operation(summary = "Get latest crypto information by symbol")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successful operation"),
            @ApiResponse(responseCode = "204", description = "No content (crypto not found)")
    })
    @GetMapping("/latest-info")
    public ResponseEntity<CryptoBo> getLatestCryptoInfo(@RequestParam String symbol) {
        return ok(cryptoService.getCryptoInfo(symbol));
    }


    @Operation(summary = "Get all available crypto symbols")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successful operation")
    })
    @GetMapping("/all-symbols")
    public ResponseEntity<Set<String>> getAllCryptos() {
        return ok(cryptoService.getAllCryptos());
    }
}
