package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.domain.UserRole;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.stereotype.Component;

@Component
public class KeycloakJwtAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private static final Set<String> SUPPORTED_ROLES = Set.of(
            UserRole.UCE_STUDENT.name(),
            UserRole.UCE_CLIENT.name(),
            UserRole.UCE_ADMIN.name()
    );

    private final JwtGrantedAuthoritiesConverter defaultAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Set<GrantedAuthority> authorities = new LinkedHashSet<>(defaultAuthoritiesConverter.convert(jwt));
        for (String role : extractRealmRoles(jwt)) {
            if (SUPPORTED_ROLES.contains(role)) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
            }
        }
        return new JwtAuthenticationToken(jwt, authorities, jwt.getSubject());
    }

    public static List<String> extractRealmRoles(Jwt jwt) {
        if (jwt == null) {
            return List.of();
        }
        Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
        if (realmAccess == null) {
            return List.of();
        }
        Object rolesObj = realmAccess.get("roles");
        if (!(rolesObj instanceof Collection<?> rawRoles)) {
            return List.of();
        }
        return rawRoles.stream()
                .filter(String.class::isInstance)
                .map(String.class::cast)
                .toList();
    }

    public static UserRole resolvePrimaryRole(Jwt jwt) {
        List<String> roles = extractRealmRoles(jwt);
        if (roles.contains(UserRole.UCE_ADMIN.name())) {
            return UserRole.UCE_ADMIN;
        }
        if (roles.contains(UserRole.UCE_STUDENT.name())) {
            return UserRole.UCE_STUDENT;
        }
        if (roles.contains(UserRole.UCE_CLIENT.name())) {
            return UserRole.UCE_CLIENT;
        }
        return null;
    }
}