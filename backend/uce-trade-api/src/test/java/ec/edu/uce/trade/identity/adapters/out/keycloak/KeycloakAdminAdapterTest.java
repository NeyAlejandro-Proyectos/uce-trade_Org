package ec.edu.uce.trade.identity.adapters.out.keycloak;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withCreatedEntity;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withNoContent;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.net.URI;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class KeycloakAdminAdapterTest {

    private MockRestServiceServer mockServer;
    private KeycloakAdminAdapter adapter;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(builder).build();
        KeycloakProperties properties = new KeycloakProperties(
                "http://localhost:8080",
                "uce-trade",
                "master",
                "admin-cli",
                "",
                "admin",
                "admin"
        );
        adapter = new KeycloakAdminAdapter(builder, properties);
    }

    @Test
    void createUserWithRoleAssignsUceStudentRoleAndReturnsUserId() {
        mockServer.expect(requestTo("http://localhost:8080/realms/master/protocol/openid-connect/token"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(Matchers.containsString("grant_type=password")))
                .andRespond(withSuccess("{\"access_token\":\"adm-token\"}", MediaType.APPLICATION_JSON));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer adm-token"))
                .andRespond(withCreatedEntity(URI.create("http://localhost:8080/admin/realms/uce-trade/users/kc-user-42")));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/roles/UCE_STUDENT"))
                .andExpect(method(HttpMethod.GET))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer adm-token"))
                .andRespond(withSuccess("{\"id\":\"role-1\",\"name\":\"UCE_STUDENT\"}", MediaType.APPLICATION_JSON));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users/kc-user-42/role-mappings/realm"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer adm-token"))
                .andRespond(withNoContent());

        String userId = adapter.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        );

        assertThat(userId).isEqualTo("kc-user-42");
        mockServer.verify();
    }

    @Test
    void createUserWithRoleSupportsClientCredentialsGrant() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer clientCredsServer = MockRestServiceServer.bindTo(builder).build();
        KeycloakAdminAdapter clientCredsAdapter = new KeycloakAdminAdapter(
                builder,
                new KeycloakProperties(
                        "http://localhost:8080",
                        "uce-trade",
                        "master",
                        "uce-trade-admin",
                        "secret-123",
                        "",
                        ""
                )
        );

        clientCredsServer.expect(requestTo("http://localhost:8080/realms/master/protocol/openid-connect/token"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(Matchers.containsString("grant_type=client_credentials")))
                .andExpect(content().string(Matchers.containsString("client_secret=secret-123")))
                .andRespond(withSuccess("{\"access_token\":\"cc-token\"}", MediaType.APPLICATION_JSON));

        clientCredsServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer cc-token"))
                .andRespond(withCreatedEntity(URI.create("http://localhost:8080/admin/realms/uce-trade/users/kc-cc-1")));

        clientCredsServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/roles/UCE_STUDENT"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("{\"id\":\"role-1\",\"name\":\"UCE_STUDENT\"}", MediaType.APPLICATION_JSON));

        clientCredsServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users/kc-cc-1/role-mappings/realm"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withNoContent());

        String userId = clientCredsAdapter.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        );

        assertThat(userId).isEqualTo("kc-cc-1");
        clientCredsServer.verify();
    }

    @Test
    void createUserWithRoleRollsBackKeycloakUserWhenRoleAssignmentFails() {
        mockServer.expect(requestTo("http://localhost:8080/realms/master/protocol/openid-connect/token"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"access_token\":\"adm-token\"}", MediaType.APPLICATION_JSON));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withCreatedEntity(URI.create("http://localhost:8080/admin/realms/uce-trade/users/kc-user-99")));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/roles/UCE_STUDENT"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("{\"id\":\"role-1\",\"name\":\"UCE_STUDENT\"}", MediaType.APPLICATION_JSON));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users/kc-user-99/role-mappings/realm"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withServerError());

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users/kc-user-99"))
                .andExpect(method(HttpMethod.DELETE))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer adm-token"))
                .andRespond(withNoContent());

        assertThatThrownBy(() -> adapter.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        )).isInstanceOf(RuntimeException.class);

        mockServer.verify();
    }

    @Test
    void createUserMapsConflictToDuplicateEmailException() {
        mockServer.expect(requestTo("http://localhost:8080/realms/master/protocol/openid-connect/token"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess("{\"access_token\":\"adm-token\"}", MediaType.APPLICATION_JSON));

        mockServer.expect(requestTo("http://localhost:8080/admin/realms/uce-trade/users"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.CONFLICT));

        assertThatThrownBy(() -> adapter.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        )).isInstanceOf(DuplicateEmailException.class);

        mockServer.verify();
    }
}
