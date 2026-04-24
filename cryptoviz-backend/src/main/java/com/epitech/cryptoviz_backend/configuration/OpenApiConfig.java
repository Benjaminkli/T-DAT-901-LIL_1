package com.epitech.cryptoviz_backend.configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;

@Configuration
public class OpenApiConfig {

    @Value("${app.swagger.url:}")
    private String swaggerUrl;

    @Value("${server.port:8080}")
    private String serverPort;

    @Value("${server.servlet.context-path:}")
    private String contextPath;

    @Bean
    public OpenAPI customOpenAPI() {
        List<Server> servers = new ArrayList<>();

        if (swaggerUrl != null && !swaggerUrl.isEmpty() && !swaggerUrl.equals("http://localhost:8080")) {
            servers.add(new Server().url(swaggerUrl).description("Production Server"));
        }

        String localUrl = "http://localhost:" + serverPort + (contextPath != null ? contextPath : "");
        servers.add(new Server().url(localUrl).description("Local Server"));

        servers.add(new Server().url("/").description("Current Server"));

        return new OpenAPI()
                .info(new Info()
                        .title("CryptoViz API")
                        .description("Real-time crypto currencies analysis tool")
                        .version("1.0.0"))
                .servers(servers)
                .components(new Components()
                        .addSecuritySchemes("cookieAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.COOKIE)
                                .name("jwt")))
                .addSecurityItem(new SecurityRequirement().addList("cookieAuth"));
    }
}
