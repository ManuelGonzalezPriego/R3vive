package com.revive.revive.openapi;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("R3vive API")
                        .version("1.0")
                        .description("Documentación de la API de R3vive"))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth")) // Referencia al esquema de abajo
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", // Nombre del esquema
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP) // Tipo HTTP
                                        .scheme("bearer") // Esquema Bearer
                                        .bearerFormat("JWT"))); // Formato JWT
    }
}
