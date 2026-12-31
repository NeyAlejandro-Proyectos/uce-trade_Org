package ec.edu.uce.trade.ventures.adapters.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.adapters.in.web.SecurityTestConfig;
import ec.edu.uce.trade.ventures.application.UpdateCommissionUseCase;
import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import ec.edu.uce.trade.ventures.domain.VentureValidationException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = AdminCommissionController.class)
@Import({SecurityTestConfig.class, VentureExceptionHandler.class})
class AdminCommissionControllerTest {

    private static final String URL = "/api/v1/admin/config/commission";
    private static final String BODY = "{\"commissionPct\":12.5}";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UpdateCommissionUseCase updateCommissionUseCase;

    private static JwtRequestPostProcessor tokenWithRole(String role) {
        return jwt()
                .jwt(token -> token
                        .subject("kc-admin-1")
                        .claim("realm_access", Map.of("roles", List.of(role))))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    @Test
    void adminUpdatesCommission() throws Exception {
        when(updateCommissionUseCase.updateCommission(any()))
                .thenReturn(new PlatformCommission(new BigDecimal("12.50"), Instant.parse("2026-12-30T10:00:00Z")));

        mockMvc.perform(put(URL)
                        .with(tokenWithRole("UCE_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.commissionPct").value(12.50))
                .andExpect(jsonPath("$.updatedAt").value("2026-12-30T10:00:00Z"));
    }

    @Test
    void outOfRangeValueReturns400() throws Exception {
        when(updateCommissionUseCase.updateCommission(any()))
                .thenThrow(new VentureValidationException("Commission percentage must be between 0 and 100"));

        mockMvc.perform(put(URL)
                        .with(tokenWithRole("UCE_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"commissionPct\":150}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void studentCannotUpdateCommission() throws Exception {
        mockMvc.perform(put(URL)
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isForbidden());
        verifyNoInteractions(updateCommissionUseCase);
    }

    @Test
    void clientCannotUpdateCommission() throws Exception {
        mockMvc.perform(put(URL)
                        .with(tokenWithRole("UCE_CLIENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousGets401() throws Exception {
        mockMvc.perform(put(URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isUnauthorized());
    }
}