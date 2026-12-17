package ec.edu.uce.trade.identity.adapters.out.keycloak;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "keycloak.admin")
public record KeycloakProperties(
        String serverUrl,
        String realm,
        String adminRealm,
        String clientId,
        String clientSecret,
        String username,
        String password
) {
}
