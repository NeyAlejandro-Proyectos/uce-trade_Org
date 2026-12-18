package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.adapters.out.keycloak.InMemorySessionRevocationAdapter;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Import;

/**
 * Loads the real security setup (UT-91 + UT-109) into {@code @WebMvcTest} slices:
 * {@code @Import(SecurityTestConfig.class)}.
 */
@TestConfiguration
@Import({
        SecurityConfig.class,
        KeycloakJwtAuthenticationConverter.class,
        ProblemDetailAuthenticationEntryPoint.class,
        ProblemDetailAccessDeniedHandler.class,
        RevokedTokenFilter.class,
        InMemorySessionRevocationAdapter.class,
        GlobalExceptionHandler.class
})
public class SecurityTestConfig {
}
