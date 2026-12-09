package ec.edu.uce.trade.identity.adapters.in.web;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Keycloak resource server (UT-91 / UT-109, API Specification section 2).
 *
 * <p>Every request except the public ones needs a valid Keycloak access token. Realm roles are
 * mapped by {@link KeycloakJwtAuthenticationConverter}. Errors use RFC 7807: 401 UNAUTHORIZED
 * ({@link ProblemDetailAuthenticationEntryPoint}) and 403 FORBIDDEN
 * ({@link ProblemDetailAccessDeniedHandler}).
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    static final String STUDENT = "UCE_STUDENT";
    static final String ADMIN = "UCE_ADMIN";

    private static final List<String> DEFAULT_ALLOWED_ORIGINS = List.of(
            "http://localhost:5173",
            "http://tauri.localhost",
            "https://tauri.localhost",
            "tauri://localhost",
            "https://localhost",
            "http://localhost",
            "http://uce-trade-frontend-qa-7717.s3-website-us-east-1.amazonaws.com",
            "http://uce-trade-frontend-prod-7717.s3-website-us-east-1.amazonaws.com"
    );

    @Value("${app.cors.allowed-origins:}")
    private List<String> extraAllowedOrigins = List.of();
    private final KeycloakJwtAuthenticationConverter jwtAuthenticationConverter;
    private final ProblemDetailAuthenticationEntryPoint authenticationEntryPoint;
    private final ProblemDetailAccessDeniedHandler accessDeniedHandler;
    private final RevokedTokenFilter revokedTokenFilter;

    public SecurityConfig(
            KeycloakJwtAuthenticationConverter jwtAuthenticationConverter,
            ProblemDetailAuthenticationEntryPoint authenticationEntryPoint,
            ProblemDetailAccessDeniedHandler accessDeniedHandler,
            RevokedTokenFilter revokedTokenFilter
    ) {
        this.jwtAuthenticationConverter = jwtAuthenticationConverter;
        this.authenticationEntryPoint = authenticationEntryPoint;
        this.accessDeniedHandler = accessDeniedHandler;
        this.revokedTokenFilter = revokedTokenFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/register").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/health/**", "/actuator/info").permitAll()
                        .requestMatchers("/v3/api-docs", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()

                        // User profiles (US-04): "me" needs a token; public profiles of other users do not.
                        .requestMatchers("/api/v1/users/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/users/*", "/api/v1/users/*/public").permitAll()

                        // Student venture management (US-05): only UCE_STUDENT (403 for UCE_CLIENT).
                        .requestMatchers(HttpMethod.POST, "/api/v1/ventures").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.GET, "/api/v1/ventures/my", "/api/v1/ventures/me").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.PUT, "/api/v1/ventures/*").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/ventures/*").hasRole(STUDENT)

                        // Administration.
                        .requestMatchers("/api/v1/admin/**").hasRole(ADMIN)

                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                )
                .addFilterAfter(revokedTokenFilter, BearerTokenAuthenticationFilter.class)
                .build();
    }

    // Allows desktop (Tauri), Android (Capacitor), S3 static web frontends, and env-configured origins to call the API
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        Set<String> allowedOrigins = new LinkedHashSet<>(DEFAULT_ALLOWED_ORIGINS);
        if (extraAllowedOrigins != null) {
            extraAllowedOrigins.stream()
                    .map(String::trim)
                    .filter(origin -> !origin.isEmpty())
                    .forEach(allowedOrigins::add);
        }

        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(new ArrayList<>(allowedOrigins));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
