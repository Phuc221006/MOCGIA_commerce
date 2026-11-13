package com.mocgia.commerce.shared.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfiguration {
    @Bean
    OpenAPI commerceOpenApi() {
        return new OpenAPI().info(new Info().title("Mộc Gia Commerce API").version("v1")
                .description("Catalog API of the Mộc Gia modular monolith."));
    }
}
