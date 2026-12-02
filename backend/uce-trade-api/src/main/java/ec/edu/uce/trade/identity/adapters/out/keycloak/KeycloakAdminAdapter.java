package ec.edu.uce.trade.identity.adapters.out.keycloak;

import com.fasterxml.jackson.annotation.JsonProperty;
import ec.edu.uce.trade.identity.application.IdentityProviderPort;
import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.net.URI;
import java.util.List;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

@Component
@EnableConfigurationProperties(KeycloakProperties.class)
public class KeycloakAdminAdapter implements IdentityProviderPort {

    private final RestClient restClient;
    private final KeycloakProperties properties;

    public KeycloakAdminAdapter(RestClient.Builder restClientBuilder, KeycloakProperties properties) {
        this.properties = properties;
        this.restClient = restClientBuilder
                .baseUrl(normalizeBaseUrl(properties.serverUrl()))
                .build();
    }

    @Override
    public String createUserWithRole(String email, String fullName, String password, UserRole role) {
        String accessToken = obtainAdminAccessToken();
        String userId = createUser(email, fullName, password, accessToken);

        try {
            RoleRepresentation realmRole = resolveRealmRole(role.name(), accessToken);
            assignRealmRole(userId, realmRole, accessToken);
            return userId;
        } catch (RuntimeException ex) {
            try {
                deleteUserWithToken(userId, accessToken);
            } catch (RuntimeException rollbackEx) {
                ex.addSuppressed(rollbackEx);
            }
            throw ex;
        }
    }

    @Override
    public void deleteUser(String keycloakUserId) {
        if (!StringUtils.hasText(keycloakUserId)) {
            return;
        }
        String accessToken = obtainAdminAccessToken();
        deleteUserWithToken(keycloakUserId, accessToken);
    }

    private String obtainAdminAccessToken() {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("client_id", properties.clientId());

        if (StringUtils.hasText(properties.username()) && StringUtils.hasText(properties.password())) {
            form.add("grant_type", "password");
            form.add("username", properties.username());
            form.add("password", properties.password());
            if (StringUtils.hasText(properties.clientSecret())) {
                form.add("client_secret", properties.clientSecret());
            }
        } else {
            form.add("grant_type", "client_credentials");
            form.add("client_secret", properties.clientSecret());
        }

        TokenResponse tokenResponse = restClient.post()
                .uri("/realms/{adminRealm}/protocol/openid-connect/token", properties.adminRealm())
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(TokenResponse.class);

        if (tokenResponse == null || !StringUtils.hasText(tokenResponse.accessToken())) {
            throw new IllegalStateException("Keycloak admin token response did not include an access_token");
        }
        return tokenResponse.accessToken();
    }

    private String createUser(String email, String fullName, String password, String accessToken) {
        String[] nameParts = splitFullName(fullName);
        CreateUserPayload payload = new CreateUserPayload(
                email,
                email,
                nameParts[0],
                nameParts[1],
                true,
                false,
                List.of(new CredentialPayload("password", password, false))
        );

        try {
            ResponseEntity<Void> response = restClient.post()
                    .uri("/admin/realms/{realm}/users", properties.realm())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();

            URI location = response.getHeaders().getLocation();
            if (location == null || !StringUtils.hasText(location.getPath())) {
                throw new IllegalStateException("Keycloak user creation response is missing Location header");
            }
            String path = location.getPath();
            int lastSlash = path.lastIndexOf('/');
            String userId = lastSlash >= 0 ? path.substring(lastSlash + 1) : path;
            if (!StringUtils.hasText(userId)) {
                throw new IllegalStateException("Keycloak user creation Location header did not contain user id");
            }
            return userId;
        } catch (HttpClientErrorException.Conflict ex) {
            throw new DuplicateEmailException("Email is already registered in identity provider: " + email, ex);
        }
    }

    private RoleRepresentation resolveRealmRole(String roleName, String accessToken) {
        RoleRepresentation role = restClient.get()
                .uri("/admin/realms/{realm}/roles/{roleName}", properties.realm(), roleName)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .retrieve()
                .body(RoleRepresentation.class);

        if (role == null || !StringUtils.hasText(role.id()) || !StringUtils.hasText(role.name())) {
            throw new IllegalStateException("Keycloak realm role not found: " + roleName);
        }
        return role;
    }

    private void assignRealmRole(String userId, RoleRepresentation role, String accessToken) {
        restClient.post()
                .uri("/admin/realms/{realm}/users/{userId}/role-mappings/realm", properties.realm(), userId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON)
                .body(List.of(role))
                .retrieve()
                .toBodilessEntity();
    }

    private void deleteUserWithToken(String userId, String accessToken) {
        try {
            restClient.delete()
                    .uri("/admin/realms/{realm}/users/{userId}", properties.realm(), userId)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound ignored) {
            // User already absent in Keycloak; nothing left to delete.
        }
    }

    private static String normalizeBaseUrl(String serverUrl) {
        if (!StringUtils.hasText(serverUrl)) {
            return "";
        }
        return serverUrl.endsWith("/") ? serverUrl.substring(0, serverUrl.length() - 1) : serverUrl;
    }

    private static String[] splitFullName(String fullName) {
        String trimmed = fullName == null ? "" : fullName.trim();
        int spaceIndex = trimmed.indexOf(' ');
        if (spaceIndex < 0) {
            return new String[]{trimmed, ""};
        }
        return new String[]{
                trimmed.substring(0, spaceIndex).trim(),
                trimmed.substring(spaceIndex + 1).trim()
        };
    }

    private record TokenResponse(@JsonProperty("access_token") String accessToken) {
    }

    private record CreateUserPayload(
            String username,
            String email,
            String firstName,
            String lastName,
            boolean enabled,
            boolean emailVerified,
            List<CredentialPayload> credentials
    ) {
    }

    private record CredentialPayload(
            String type,
            String value,
            boolean temporary
    ) {
    }

    private record RoleRepresentation(
            String id,
            String name
    ) {
    }
}
