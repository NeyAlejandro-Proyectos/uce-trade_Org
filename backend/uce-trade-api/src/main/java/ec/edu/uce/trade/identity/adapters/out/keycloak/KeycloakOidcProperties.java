package ec.edu.uce.trade.identity.adapters.out.keycloak;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "keycloak.oidc")
public record KeycloakOidcProperties(
        String clientId,
        String clientSecret
) {
}
