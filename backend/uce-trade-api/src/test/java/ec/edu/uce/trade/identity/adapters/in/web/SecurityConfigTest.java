package ec.edu.uce.trade.identity.adapters.in.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.application.GetCurrentUserService;
import ec.edu.uce.trade.identity.application.IdentityProviderPort;
import ec.edu.uce.trade.identity.application.LogoutService;
import ec.edu.uce.trade.identity.application.SyncUserService;
import ec.edu.uce.trade.identity.application.RegisterClientService;
import ec.edu.uce.trade.identity.application.RegisterStudentService;
import ec.edu.uce.trade.identity.application.UserRepositoryPort;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultMatcher;

/**
 * Access rules of UT-91 + UT-109: 401 without a valid token, 403 with the wrong role, and public
 * routes that stay open. Requests that pass security may end in 404 here because only the
 * auth controller is loaded in this slice; what matters is that they are not 401 or 403.
 */
@WebMvcTest(controllers = AuthController.class)
@Import({
        SecurityTestConfig.class,
        RegisterStudentService.class,
        RegisterClientService.class,
        SyncUserService.class,
        GetCurrentUserService.class,
        LogoutService.class
})
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepositoryPort userRepositoryPort;

    @MockitoBean
    private IdentityProviderPort identityProviderPort;

    private static ResultMatcher passedSecurity() {
        return result -> assertThat(result.getResponse().getStatus()).isNotIn(401, 403);
    }

    @Test
    void protectedEndpointWithoutTokenReturns401Problem() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.instance").value("/api/v1/users/me"));
    }

    @Test
    void malformedTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/users/me").header("Authorization", "Bearer not-a-jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void anyAuthenticatedUserCanReachTheirProfile() throws Exception {
        mockMvc.perform(get("/api/v1/users/me")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_CLIENT"))))
                .andExpect(passedSecurity());
    }

    @Test
    void clientCannotCreateVentureAndGets403Problem() throws Exception {
        mockMvc.perform(post("/api/v1/ventures")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_CLIENT")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void clientCannotEditVenture() throws Exception {
        mockMvc.perform(put("/api/v1/ventures/a1b2c3d4-5678-90ab-cdef-112233445566")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_CLIENT")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void studentPassesTheVentureRules() throws Exception {
        mockMvc.perform(get("/api/v1/ventures/me")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT"))))
                .andExpect(passedSecurity());
    }

    @Test
    void studentCannotUseAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/v1/admin/ventures/pending")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void adminPassesTheAdminRules() throws Exception {
        mockMvc.perform(get("/api/v1/admin/ventures/pending")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_ADMIN"))))
                .andExpect(passedSecurity());
    }

    @Test
    void publicProfileDoesNotNeedToken() throws Exception {
        mockMvc.perform(get("/api/v1/users/8f14e45f-ea9a-4b12-9c31-1029384756ab"))
                .andExpect(passedSecurity());
    }

    @Test
    void signUpIsPublic() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void healthAndSwaggerArePublic() throws Exception {
        mockMvc.perform(get("/actuator/health")).andExpect(passedSecurity());
        mockMvc.perform(get("/v3/api-docs")).andExpect(passedSecurity());
        mockMvc.perform(get("/swagger-ui.html")).andExpect(passedSecurity());
    }

    @Test
    void myVenturesNeedATokenEvenThoughVentureDetailsArePublic() throws Exception {
        mockMvc.perform(get("/api/v1/ventures/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/ventures/me")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_CLIENT"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void publicRoutesOfTheApiSpecificationDoNotNeedAToken() throws Exception {
        String ventureId = "a1b2c3d4-5678-90ab-cdef-112233445566";
        for (String path : new String[] {
                "/api/v1/ventures/" + ventureId,
                "/api/v1/ventures/" + ventureId + "/comments",
                "/api/v1/ventures/" + ventureId + "/reviews",
                "/api/v1/catalog/home",
                "/api/v1/catalog/ventures",
                "/api/v1/search/suggest",
                "/api/v1/search/semantic",
                "/api/v1/categories"
        }) {
            mockMvc.perform(get(path)).andExpect(passedSecurity());
        }
    }

    @Test
    void onlyStudentsAndClientsCanEditTheirProfile() throws Exception {
        mockMvc.perform(put("/api/v1/users/me")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/api/v1/users/me")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(passedSecurity());
    }

    @Test
    void tokenWithoutAPlatformRoleCannotReadAProfile() throws Exception {
        mockMvc.perform(get("/api/v1/users/me").with(jwt()))
                .andExpect(status().isForbidden());
    }

    @Test
    void dashboardsAreLimitedToTheirRole() throws Exception {
        mockMvc.perform(get("/api/v1/dashboards/student")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_CLIENT"))))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/dashboards/admin")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT"))))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/dashboards/student")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT"))))
                .andExpect(passedSecurity());
    }

    @Test
    void otherEndpointsRequireAToken() throws Exception {
        mockMvc.perform(get("/api/v1/config/commission"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void avatarEndpointsAllowStudentsAndClientsOnly() throws Exception {
        mockMvc.perform(post("/api/v1/users/me/avatar")).andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/v1/users/me/avatar")).andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/users/me/avatar")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_ADMIN"))))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/v1/users/me/avatar")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_ADMIN"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/users/me/avatar")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_STUDENT"))))
                .andExpect(passedSecurity());
        mockMvc.perform(delete("/api/v1/users/me/avatar")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_UCE_CLIENT"))))
                .andExpect(passedSecurity());
    }
}
