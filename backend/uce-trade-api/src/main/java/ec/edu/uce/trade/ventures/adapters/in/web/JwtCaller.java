package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
import java.util.Collection;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

/**
 * Reads the caller from the Keycloak JWT.
 *
 * <p>Roles are read from the {@code realm_access.roles} claim and also from the Spring
 * authorities, so the check works both before and after the custom
 * {@code JwtAuthenticationConverter} of UT-91 is in place.
 */
final class JwtCaller {

    static final String STUDENT_ROLE = "UCE_STUDENT";

    private JwtCaller() {
    }

    static String subjectOf(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null || jwt.getSubject().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "A valid Keycloak access token is required");
        }
        return jwt.getSubject();
    }

    /**
     * Returns the subject of the caller if they have the {@code UCE_STUDENT} role,
     * otherwise throws 403 (for example a {@code UCE_CLIENT}).
     */
    static String requireStudent(Jwt jwt) {
        String subject = subjectOf(jwt);
        if (!hasRole(jwt, STUDENT_ROLE)) {
            throw new VentureAccessDeniedException("Only UCE_STUDENT accounts can manage ventures");
        }
        return subject;
    }

    static boolean hasRole(Jwt jwt, String role) {
        Object realmAccess = jwt.getClaims().get("realm_access");
        if (realmAccess instanceof Map<?, ?> claims
                && claims.get("roles") instanceof Collection<?> roles
                && roles.contains(role)) {
            return true;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return false;
        }
        for (GrantedAuthority authority : authentication.getAuthorities()) {
            String name = authority.getAuthority();
            if (role.equals(name) || ("ROLE_" + role).equals(name)) {
                return true;
            }
        }
        return false;
    }
}
