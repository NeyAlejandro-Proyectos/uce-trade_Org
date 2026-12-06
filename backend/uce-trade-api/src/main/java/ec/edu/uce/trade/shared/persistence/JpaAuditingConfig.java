package ec.edu.uce.trade.shared.persistence;

import java.util.Optional;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Fills {@code created_by} / {@code updated_by} with the Keycloak subject of the caller.
 *
 * <p>Kept in its own class (not on the application class) so {@code @WebMvcTest} slices
 * do not try to start JPA.
 */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorAware")
public class JpaAuditingConfig {

    static final String SYSTEM_AUDITOR = "system";
    static final int MAX_AUDITOR_LENGTH = 64;

    @Bean
    public AuditorAware<String> auditorAware() {
        return () -> Optional.of(currentAuditor());
    }

    /**
     * Returns who is making the change: the email in the caller's Keycloak token, the token
     * subject if the token has no email, or {@code system} for anonymous calls such as public
     * sign-up. The email is used so audit columns and n8n alerts never expose Keycloak IDs.
     */
    public static String currentAuditor() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return SYSTEM_AUDITOR;
        }
        if (authentication.getPrincipal() instanceof Jwt jwt) {
            String email = jwt.getClaimAsString("email");
            if (email != null && !email.isBlank()) {
                return truncate(email.trim().toLowerCase());
            }
        }
        String name = authentication.getName();
        if (name == null || name.isBlank()) {
            return SYSTEM_AUDITOR;
        }
        return truncate(name);
    }

    /** Audit columns are VARCHAR(64). */
    private static String truncate(String value) {
        return value.length() <= MAX_AUDITOR_LENGTH ? value : value.substring(0, MAX_AUDITOR_LENGTH);
    }
}
