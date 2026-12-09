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
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = AuthController.class)
@Import({
        SecurityConfig.class,
        GlobalExceptionHandler.class,
        RegisterStudentService.class,
        RegisterClientService.class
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
    void corsAllowsS3QaProdAndConfiguredOrigins() throws Exception {
        for (String origin : new String[] {
                "http://uce-trade-frontend-qa-7717.s3-website-us-east-1.amazonaws.com",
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
}
