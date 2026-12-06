package ec.edu.uce.trade.identity.adapters.in.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;

/**
 * Keycloak resource server (UT-109, API Specification section 2).
 *
 * <p>Every request except the public ones must carry a valid Keycloak access token
 * ({@code Authorization: Bearer <token>}). Realm roles are read from the token by
 * {@link KeycloakRealmRoleConverter}. Errors use RFC 7807: 401 UNAUTHORIZED and 403 FORBIDDEN.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    static final String STUDENT = "UCE_STUDENT";
    static final String ADMIN = "UCE_ADMIN";

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, ObjectMapper objectMapper) throws Exception {
        AuthenticationEntryPoint unauthorized = SecurityProblemResponses.unauthorized(objectMapper);
        AccessDeniedHandler forbidden = SecurityProblemResponses.forbidden(objectMapper);

        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Public: sign-up, health check and API docs (Swagger is disabled in production).
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/register").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/health/**", "/actuator/info").permitAll()
                        .requestMatchers("/v3/api-docs", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()

                        // User profiles (US-04): "me" needs a token; public profiles of other users do not.
                        .requestMatchers("/api/v1/users/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/users/*", "/api/v1/users/*/public").permitAll()

                        // Student venture management (US-05).
                        .requestMatchers(HttpMethod.POST, "/api/v1/ventures").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.GET, "/api/v1/ventures/my", "/api/v1/ventures/me").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.PUT, "/api/v1/ventures/*").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/ventures/*").hasRole(STUDENT)

                        // Administration.
                        .requestMatchers("/api/v1/admin/**").hasRole(ADMIN)

                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(new KeycloakRealmRoleConverter()))
                        .authenticationEntryPoint(unauthorized)
                        .accessDeniedHandler(forbidden)
                )
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(unauthorized)
                        .accessDeniedHandler(forbidden)
                )
                .build();
    }
}
