package ec.edu.uce.trade.shared.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

class JpaAuditingConfigTest {

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    private static void authenticate(Jwt jwt) {
        SecurityContextHolder.getContext().setAuthentication(new JwtAuthenticationToken(jwt, List.of(), jwt.getSubject()));
    }

    @Test
    void usesTheEmailOfTheTokenSoKeycloakIdsAreNotStored() {
        authenticate(Jwt.withTokenValue("t").header("alg", "RS256")
                .subject("3f2a9c1e-keycloak-id")
                .claim("email", "JMancero@UCE.edu.ec")
                .build());

        assertThat(JpaAuditingConfig.currentAuditor()).isEqualTo("jmancero@uce.edu.ec");
    }

    @Test
    void fallsBackToTheSubjectWhenTheTokenHasNoEmail() {
        authenticate(Jwt.withTokenValue("t").header("alg", "RS256").subject("kc-123").build());

        assertThat(JpaAuditingConfig.currentAuditor()).isEqualTo("kc-123");
    }

    @Test
    void anonymousCallsAreRecordedAsSystem() {
        assertThat(JpaAuditingConfig.currentAuditor()).isEqualTo("system");

        SecurityContextHolder.getContext().setAuthentication(new AnonymousAuthenticationToken(
                "key", "anonymousUser", AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS")));
        assertThat(JpaAuditingConfig.currentAuditor()).isEqualTo("system");
    }

    @Test
    void longValuesFitTheAuditColumn() {
        authenticate(Jwt.withTokenValue("t").header("alg", "RS256")
                .subject("kc-1")
                .claim("email", "a".repeat(80) + "@uce.edu.ec")
                .build());

        assertThat(JpaAuditingConfig.currentAuditor()).hasSize(JpaAuditingConfig.MAX_AUDITOR_LENGTH);
    }
}
