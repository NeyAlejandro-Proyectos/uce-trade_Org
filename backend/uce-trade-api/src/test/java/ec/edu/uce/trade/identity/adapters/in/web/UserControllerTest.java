package ec.edu.uce.trade.identity.adapters.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.application.GetCurrentUserService;
import ec.edu.uce.trade.identity.application.IdentityProviderPort;
import ec.edu.uce.trade.identity.application.LogoutService;
import ec.edu.uce.trade.identity.application.RegisterClientService;
import ec.edu.uce.trade.identity.application.RegisterStudentService;
import ec.edu.uce.trade.identity.application.SyncUserCommand;
import ec.edu.uce.trade.identity.application.SyncUserService;
import ec.edu.uce.trade.identity.application.UserProfileResult;
import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = UserController.class)
@Import({
        SecurityConfig.class,
        KeycloakJwtAuthenticationConverter.class,
        ProblemDetailAuthenticationEntryPoint.class,
        RevokedTokenFilter.class,
        GlobalExceptionHandler.class,
        GetCurrentUserService.class,
        SyncUserService.class,
        LogoutService.class,
        RegisterStudentService.class,
        RegisterClientService.class
})
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GetCurrentUserUseCaseAdapterStub getCurrentUserUseCaseAdapterStub;

    @MockitoBean
    private ec.edu.uce.trade.identity.application.UserRepositoryPort userRepositoryPort;

    @MockitoBean
    private IdentityProviderPort identityProviderPort;

    @Test
    void getCurrentUserWithoutTokenReturns401ProblemDetail() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void getCurrentUserWithValidJwtReturns200Profile() throws Exception {
        UUID userId = UUID.fromString("66666666-6666-6666-6666-666666666666");
        Instant createdAt = Instant.parse("2026-12-08T10:00:00Z");

        when(userRepositoryPort.findByKeycloakId("kc-admin-1")).thenReturn(java.util.Optional.empty());
        when(userRepositoryPort.findByEmail("admin@uce.edu.ec")).thenReturn(java.util.Optional.empty());

        mockMvc.perform(get("/api/v1/users/me")
                        .with(jwt()
                                .jwt(builder -> builder
                                        .subject("kc-admin-1")
                                        .claim("email", "admin@uce.edu.ec")
                                        .claim("name", "Admin UCE")
                                        .claim("realm_access", Map.of("roles", List.of("UCE_ADMIN")))
                                        .issuedAt(createdAt))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.keycloakId").value("kc-admin-1"))
                .andExpect(jsonPath("$.email").value("admin@uce.edu.ec"))
                .andExpect(jsonPath("$.role").value(UserRole.UCE_ADMIN.name()))
                .andExpect(jsonPath("$.accountType").value(AccountType.ADMIN.name()));
    }

    interface GetCurrentUserUseCaseAdapterStub {}
}