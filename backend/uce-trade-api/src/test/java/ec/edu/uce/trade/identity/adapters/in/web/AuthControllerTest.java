package ec.edu.uce.trade.identity.adapters.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.application.IdentityProviderPort;
import ec.edu.uce.trade.identity.application.RegisterClientService;
import ec.edu.uce.trade.identity.application.RegisterStudentService;
import ec.edu.uce.trade.identity.application.UserRepositoryPort;
import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import ec.edu.uce.trade.identity.adapters.out.keycloak.InMemorySessionRevocationAdapter;
import ec.edu.uce.trade.identity.application.GetCurrentUserService;
import ec.edu.uce.trade.identity.application.LogoutService;
import ec.edu.uce.trade.identity.application.SyncUserService;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = AuthController.class)
@Import({
        SecurityConfig.class,
        KeycloakJwtAuthenticationConverter.class,
        ProblemDetailAuthenticationEntryPoint.class,
        ProblemDetailAccessDeniedHandler.class,
        RevokedTokenFilter.class,
        GlobalExceptionHandler.class,
        RegisterStudentService.class,
        RegisterClientService.class,
        SyncUserService.class,
        GetCurrentUserService.class,
        LogoutService.class,
        InMemorySessionRevocationAdapter.class
})
@TestPropertySource(properties = "app.cors.allowed-origins=https://qa.ucetrade.edu.ec")
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepositoryPort userRepositoryPort;

    @MockitoBean
    private IdentityProviderPort identityProviderPort;

    @Test
    void registerStudentReturns201CreatedForValidUceStudent() throws Exception {
        UUID userId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        Instant createdAt = Instant.parse("2026-12-01T15:00:00Z");

        when(userRepositoryPort.existsByEmail("mjparedes@uce.edu.ec")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María José Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        )).thenReturn("kc-student-1");
        when(userRepositoryPort.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            return new User(
                    userId,
                    u.keycloakId(),
                    u.fullName(),
                    u.email(),
                    u.faculty(),
                    u.accountType(),
                    u.role(),
                    createdAt
            );
        });

        String payload = """
                {
                  "fullName": "María José Paredes",
                  "email": "MJParedes@UCE.EDU.EC",
                  "password": "Str0ngPass!",
                  "faculty": "Facultad de Ingeniería y Ciencias Aplicadas"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(userId.toString()))
                .andExpect(jsonPath("$.keycloakId").value("kc-student-1"))
                .andExpect(jsonPath("$.email").value("mjparedes@uce.edu.ec"))
                .andExpect(jsonPath("$.accountType").value(AccountType.STUDENT.name()))
                .andExpect(jsonPath("$.role").value(UserRole.UCE_STUDENT.name()));
    }

    @Test
    void registerStudentReturns400ValidationErrorOnNonUceEmail() throws Exception {
        String payload = """
                {
                  "fullName": "María José Paredes",
                  "email": "mjparedes@gmail.com",
                  "password": "Str0ngPass!",
                  "faculty": "Facultad de Ingeniería y Ciencias Aplicadas"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        verify(userRepositoryPort, never()).existsByEmail(any());
        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerStudentReturns400ValidationErrorWhenFacultyIsMissing() throws Exception {
        String payload = """
                {
                  "fullName": "María José Paredes",
                  "email": "mjparedes@uce.edu.ec",
                  "password": "Str0ngPass!"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        verify(userRepositoryPort, never()).existsByEmail(any());
        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerStudentReturns409ConflictOnDuplicateEmail() throws Exception {
        when(userRepositoryPort.existsByEmail("mjparedes@uce.edu.ec")).thenReturn(true);

        String payload = """
                {
                  "fullName": "María José Paredes",
                  "email": "mjparedes@uce.edu.ec",
                  "password": "Str0ngPass!",
                  "faculty": "Facultad de Ingeniería y Ciencias Aplicadas"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.code").value("CONFLICT"));

        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerStudentRollsBackKeycloakUserWhenDatabaseSaveFails() throws Exception {
        when(userRepositoryPort.existsByEmail("mjparedes@uce.edu.ec")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                eq("mjparedes@uce.edu.ec"),
                eq("María José Paredes"),
                eq("Str0ngPass!"),
                eq(UserRole.UCE_STUDENT)
        )).thenReturn("kc-rollback-99");
        doThrow(new RuntimeException("Simulated DB failure"))
                .when(userRepositoryPort).save(any(User.class));

        String payload = """
                {
                  "fullName": "María José Paredes",
                  "email": "mjparedes@uce.edu.ec",
                  "password": "Str0ngPass!",
                  "faculty": "Facultad de Ingeniería y Ciencias Aplicadas"
                }
                """;

        try {
            mockMvc.perform(post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(payload));
        } catch (Exception ignored) {
            // Unhandled persistence RuntimeException propagates after rollback.
        }

        verify(identityProviderPort).deleteUser("kc-rollback-99");
    }

    @Test
    void registerClientReturns201CreatedForValidNonUceEmailWithOptionalFaculty() throws Exception {
        UUID userId = UUID.fromString("22222222-2222-2222-2222-222222222222");
        Instant createdAt = Instant.parse("2026-12-01T16:00:00Z");

        when(userRepositoryPort.existsByEmail("carlos.mendoza@gmail.com")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                "carlos.mendoza@gmail.com",
                "Carlos Mendoza",
                "Str0ngPass!",
                UserRole.UCE_CLIENT
        )).thenReturn("kc-client-1");
        when(userRepositoryPort.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            return new User(
                    userId,
                    u.keycloakId(),
                    u.fullName(),
                    u.email(),
                    u.faculty(),
                    u.accountType(),
                    u.role(),
                    createdAt
            );
        });

        String payload = """
                {
                  "fullName": "Carlos Mendoza",
                  "email": "Carlos.Mendoza@GMAIL.COM",
                  "password": "Str0ngPass!",
                  "accountType": "CLIENT"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(userId.toString()))
                .andExpect(jsonPath("$.keycloakId").value("kc-client-1"))
                .andExpect(jsonPath("$.email").value("carlos.mendoza@gmail.com"))
                .andExpect(jsonPath("$.faculty").doesNotExist())
                .andExpect(jsonPath("$.accountType").value(AccountType.CLIENT.name()))
                .andExpect(jsonPath("$.role").value(UserRole.UCE_CLIENT.name()));
    }

    @Test
    void registerClientReturns409ConflictOnDuplicateEmail() throws Exception {
        when(userRepositoryPort.existsByEmail("carlos.mendoza@gmail.com")).thenReturn(true);

        String payload = """
                {
                  "fullName": "Carlos Mendoza",
                  "email": "carlos.mendoza@gmail.com",
                  "password": "Str0ngPass!",
                  "accountType": "CLIENT"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.title").value("Conflict"))
                .andExpect(jsonPath("$.code").value("CONFLICT"))
                .andExpect(jsonPath("$.instance").value("/api/v1/auth/register"));

        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerClientRollsBackKeycloakUserWhenDatabaseSaveFails() throws Exception {
        when(userRepositoryPort.existsByEmail("carlos.mendoza@gmail.com")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                eq("carlos.mendoza@gmail.com"),
                eq("Carlos Mendoza"),
                eq("Str0ngPass!"),
                eq(UserRole.UCE_CLIENT)
        )).thenReturn("kc-client-rollback-99");
        doThrow(new RuntimeException("Simulated DB failure"))
                .when(userRepositoryPort).save(any(User.class));

        String payload = """
                {
                  "fullName": "Carlos Mendoza",
                  "email": "carlos.mendoza@gmail.com",
                  "password": "Str0ngPass!",
                  "accountType": "CLIENT"
                }
                """;

        try {
            mockMvc.perform(post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(payload));
        } catch (Exception ignored) {
            // Unhandled persistence RuntimeException propagates after rollback.
        }

        verify(identityProviderPort).deleteUser("kc-client-rollback-99");
    }

    @Test
    void corsAllowsS3ProdAndConfiguredOrigins() throws Exception {
        for (String origin : new String[] {
                "http://uce-trade-frontend-prod-7717.s3-website-us-east-1.amazonaws.com",
                "https://qa.ucetrade.edu.ec"
        }) {
            mockMvc.perform(options("/api/v1/auth/register")
                            .header(HttpHeaders.ORIGIN, origin)
                            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                    .andExpect(status().isOk())
                    .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, origin));
        }
    }
    @Test
    void corsRejectsUnknownOrigin() throws Exception {
        mockMvc.perform(options("/api/v1/auth/register")
                        .header(HttpHeaders.ORIGIN, "https://evil.example.com")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    @Test
    void protectedEndpointsWithoutTokenReturn401Rfc7807() throws Exception {
        mockMvc.perform(post("/api/v1/auth/sync"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(post("/api/v1/auth/logout"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        
    }

    @Test
    void syncEndpointExtractsRealmRoleAndReturnsSyncedProfile() throws Exception {
        UUID userId = UUID.fromString("77777777-7777-7777-7777-777777777777");
        Instant createdAt = Instant.parse("2026-12-08T11:00:00Z");

        when(userRepositoryPort.findByKeycloakId("kc-student-jwt")).thenReturn(Optional.empty());
        when(userRepositoryPort.findByEmail("estudiante@uce.edu.ec")).thenReturn(Optional.empty());
        when(userRepositoryPort.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            return new User(
                    userId,
                    u.keycloakId(),
                    u.fullName(),
                    u.email(),
                    u.faculty(),
                    u.accountType(),
                    u.role(),
                    createdAt
            );
        });

        mockMvc.perform(post("/api/v1/auth/sync")
                        .with(jwt()
                                .jwt(builder -> builder
                                        .subject("kc-student-jwt")
                                        .claim("email", "estudiante@uce.edu.ec")
                                        .claim("name", "Estudiante UCE")
                                        .claim("faculty", "FICA")
                                        .claim("realm_access", Map.of("roles", List.of("UCE_STUDENT"))))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.keycloakId").value("kc-student-jwt"))
                .andExpect(jsonPath("$.role").value(UserRole.UCE_STUDENT.name()))
                .andExpect(jsonPath("$.accountType").value(AccountType.STUDENT.name()));
    }

    @Test
    void logoutRevokesTokenAndSubsequentRequestWithSameTokenReturns401() throws Exception {
        var jwtPostProcessor = jwt()
                .jwt(builder -> builder
                        .jti("jti-session-1")
                        .subject("kc-client-jwt")
                        .claim("sid", "sid-session-1")
                        .claim("email", "cliente@gmail.com")
                        .claim("name", "Cliente Demo")
                        .claim("realm_access", Map.of("roles", List.of("UCE_CLIENT"))));

        mockMvc.perform(post("/api/v1/auth/logout").with(jwtPostProcessor))
                .andExpect(status().isNoContent());

        verify(identityProviderPort).logout("kc-client-jwt", "sid-session-1", null);

        mockMvc.perform(post("/api/v1/auth/sync").with(jwtPostProcessor))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void unexpectedErrorReturns500Rfc7807InsteadOf401() throws Exception {
        doThrow(new IllegalStateException("Keycloak is unreachable"))
                .when(identityProviderPort).logout(any(), any(), any());

        mockMvc.perform(post("/api/v1/auth/logout")
                        .with(jwt()
                                .jwt(builder -> builder
                                        .jti("jti-error-1")
                                        .subject("kc-client-error")
                                        .claim("sid", "sid-error-1")
                                        .claim("realm_access", Map.of("roles", List.of("UCE_CLIENT"))))))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.detail").value("An unexpected error occurred. Please try again later."));
    }
}