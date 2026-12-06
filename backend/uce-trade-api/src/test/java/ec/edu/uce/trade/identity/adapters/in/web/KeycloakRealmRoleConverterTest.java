package ec.edu.uce.trade.identity.adapters.in.web;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;

class KeycloakRealmRoleConverterTest {

    private final KeycloakRealmRoleConverter converter = new KeycloakRealmRoleConverter();

    private static Jwt token(Object realmAccess) {
        Jwt.Builder builder = Jwt.withTokenValue("token")
                .header("alg", "RS256")
                .subject("kc-student-1");
        if (realmAccess != null) {
            builder.claim("realm_access", realmAccess);
        }
        return builder.build();
    }

    private static List<String> authorityNames(AbstractAuthenticationToken authentication) {
        return authentication.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList();
    }

    @Test
    void mapsPlatformRealmRolesToSpringRoles() {
        AbstractAuthenticationToken authentication = converter.convert(token(Map.of(
                "roles", List.of("UCE_STUDENT", "offline_access", "uma_authorization", "default-roles-uce-trade")
        )));

        assertThat(authorityNames(authentication)).containsExactly("ROLE_UCE_STUDENT");
    }

    @Test
    void mapsClientAndAdminRoles() {
        AbstractAuthenticationToken authentication = converter.convert(token(Map.of(
                "roles", List.of("UCE_CLIENT", "UCE_ADMIN")
        )));

        assertThat(authorityNames(authentication)).containsExactlyInAnyOrder("ROLE_UCE_CLIENT", "ROLE_UCE_ADMIN");
    }

    @Test
    void principalNameIsTheKeycloakSubject() {
        AbstractAuthenticationToken authentication = converter.convert(token(Map.of("roles", List.of("UCE_CLIENT"))));

        assertThat(authentication.getName()).isEqualTo("kc-student-1");
    }

    @Test
    void tokenWithoutRealmRolesHasNoAuthorities() {
        assertThat(authorityNames(converter.convert(token(null)))).isEmpty();
        assertThat(authorityNames(converter.convert(token(Map.of("roles", "UCE_STUDENT"))))).isEmpty();
    }
}
