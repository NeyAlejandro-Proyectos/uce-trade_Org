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
import jakarta.servlet.DispatcherType;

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
    static final String CLIENT = "UCE_CLIENT";
    static final String ADMIN = "UCE_ADMIN";

    private static final List<String> DEFAULT_ALLOWED_ORIGINS = List.of(
            "http://localhost:5173",
            "http://tauri.localhost",
            "https://tauri.localhost",
            "tauri://localhost",
            "https://localhost",
            "http://localhost",
            "http://uce-trade-frontend-prod-4598.s3-website-us-east-1.amazonaws.com"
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
                        // Error dispatches keep the original status (e.g. 500) instead of becoming 401 (UT-135)
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/register").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/health/**", "/actuator/info").permitAll()
                        .requestMatchers("/v3/api-docs", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()

                        // Rules follow the API Specification (Confluence, UT-10) section by section.

                        // 3.1 Identity & Profiles
                        .requestMatchers(HttpMethod.GET, "/api/v1/users/me").hasAnyRole(STUDENT, CLIENT, ADMIN)
                        .requestMatchers(HttpMethod.PUT, "/api/v1/users/me").hasAnyRole(STUDENT, CLIENT)
                        .requestMatchers(HttpMethod.POST, "/api/v1/users/me/avatar").hasAnyRole(STUDENT, CLIENT)
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/users/me/avatar").hasAnyRole(STUDENT, CLIENT)
                        .requestMatchers(HttpMethod.GET, "/api/v1/users/*").permitAll()

                        // 3.2 Ventures (student management first, so "/me" is not taken as a public venture id)
                        .requestMatchers(HttpMethod.GET, "/api/v1/ventures/me").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.POST, "/api/v1/ventures").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.PUT, "/api/v1/ventures/*").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/ventures/*").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.POST, "/api/v1/ventures/*/images").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.GET, "/api/v1/ventures/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/categories").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/catalog/ventures").permitAll()

                        // 3.3 Catalog, search and filters (public)
                        .requestMatchers(HttpMethod.GET,
                                "/api/v1/catalog/home",
                                "/api/v1/catalog/ventures",
                                "/api/v1/search/suggest",
                                "/api/v1/categories"
                        ).permitAll()

                        // 3.4 Comments and reviews: anyone can read them, only students and clients write comments
                        .requestMatchers(HttpMethod.GET, "/api/v1/ventures/*/comments", "/api/v1/ventures/*/reviews").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/ventures/*/comments").hasAnyRole(STUDENT, CLIENT)

                        // 3.6 Dashboards
                        .requestMatchers(HttpMethod.GET, "/api/v1/dashboards/student").hasRole(STUDENT)
                        .requestMatchers(HttpMethod.GET, "/api/v1/dashboards/admin").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/dashboards/reports/export").hasAnyRole(STUDENT, ADMIN)

                        // 3.7 Semantic search (public); AI assistant for students and clients
                        .requestMatchers(HttpMethod.GET, "/api/v1/search/semantic").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/ai/assistant/chat").hasAnyRole(STUDENT, CLIENT)

                        // Administration (3.2, 3.6, 3.7)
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

    // Allows local, desktop (Tauri), Android (Capacitor), S3 static web frontends, and env-configured origins to call the API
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
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("X-Upstream-Addr"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}