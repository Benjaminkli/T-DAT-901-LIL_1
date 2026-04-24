package com.epitech.cryptoviz_backend;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@OpenAPIDefinition(info = @Info(title = "Cryptoviz Backend", version = "1.0", description = "REST API for Cryptoviz"))
@SpringBootApplication
public class CryptovizBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(CryptovizBackendApplication.class, args);
	}

}
