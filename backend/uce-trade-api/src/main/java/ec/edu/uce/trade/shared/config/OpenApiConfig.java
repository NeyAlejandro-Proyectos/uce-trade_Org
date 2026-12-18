package ec.edu.uce.trade.shared.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * Declares the {@code bearerAuth} scheme so Swagger UI shows the Authorize button and
 * protected endpoints can be tried with a Keycloak access token (API Specification, section 7).
 */
@Configuration
@OpenAPIDefinition(info = @Info(
        title = "UCE Trade API",
        version = "v1",
        description = "REST contract of the UCE Trade modular monolith"
))
@SecurityScheme(
        name = OpenApiConfig.BEARER_AUTH,
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT"
)
public class OpenApiConfig {

    public static final String BEARER_AUTH = "bearerAuth";
}
