package ec.edu.uce.trade.identity.adapters.in.web;

import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

/**
 * Maps the Keycloak realm roles of the token ({@code realm_access.roles}) to Spring Security
 * authorities, so {@code UCE_STUDENT} becomes {@code ROLE_UCE_STUDENT} and can be checked with
 * {@code hasRole("UCE_STUDENT")} (API Specification, section 2).
 *
 * <p>Only the platform roles (prefix {@code UCE_}) are mapped; Keycloak defaults such as
 * {@code offline_access} are ignored. The principal name is the {@code sub} claim.
 */
public class KeycloakRealmRoleConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    static final String ROLE_PREFIX = "ROLE_";
    static final String PLATFORM_ROLE_PREFIX = "UCE_";

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        return new JwtAuthenticationToken(jwt, extractAuthorities(jwt), jwt.getSubject());
    }

    static Set<GrantedAuthority> extractAuthorities(Jwt jwt) {
        Set<GrantedAuthority> authorities = new LinkedHashSet<>();
        Object realmAccess = jwt.getClaims().get("realm_access");
        if (realmAccess instanceof Map<?, ?> realmClaims
                && realmClaims.get("roles") instanceof Collection<?> roles) {
            for (Object role : roles) {
                if (role instanceof String name && name.startsWith(PLATFORM_ROLE_PREFIX)) {
                    authorities.add(new SimpleGrantedAuthority(ROLE_PREFIX + name));
                }
            }
        }
        return authorities;
    }
}
