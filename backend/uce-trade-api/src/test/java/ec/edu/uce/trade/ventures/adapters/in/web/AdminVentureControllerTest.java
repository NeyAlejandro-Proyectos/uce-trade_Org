package ec.edu.uce.trade.ventures.adapters.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.adapters.in.web.SecurityTestConfig;
import ec.edu.uce.trade.ventures.application.ModerateVenturesUseCase;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureAlreadyReviewedException;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = AdminVentureController.class)
@Import({SecurityTestConfig.class, VentureExceptionHandler.class})
class AdminVentureControllerTest {

    private static final String ADMIN_KEYCLOAK_ID = "kc-admin-1";
    private static final UUID VENTURE_ID = UUID.fromString("a1b2c3d4-5678-90ab-cdef-112233445566");
    private static final String PENDING_URL = "/api/v1/admin/ventures/pending";
    private static final String STATUS_URL = "/api/v1/admin/ventures/" + VENTURE_ID + "/status";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ModerateVenturesUseCase moderateVenturesUseCase;

    private static JwtRequestPostProcessor tokenWithRole(String role) {
        return jwt()
                .jwt(token -> token
                        .subject(ADMIN_KEYCLOAK_ID)
                        .claim("realm_access", Map.of("roles", List.of(role))))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    private static Venture venture(VentureStatus status, String reason) {
        return new Venture(
                VENTURE_ID,
                UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab"),
                UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456"),
                "Logo pack", "Logo design for small businesses.",
                new BigDecimal("30.00"), new BigDecimal("10.00"), new BigDecimal("27.00"),
                status, reason, Instant.parse("2026-11-25T01:32:00Z"), null
        );
    }

    @Test
    void adminListsPendingVentures() throws Exception {
        when(moderateVenturesUseCase.listPendingVentures()).thenReturn(List.of(venture(VentureStatus.PENDING, null)));

        mockMvc.perform(get(PENDING_URL).with(tokenWithRole("UCE_ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(VENTURE_ID.toString()))
                .andExpect(jsonPath("$[0].status").value("PENDING"));
    }

    @Test
    void emptyQueueReturnsEmptyList() throws Exception {
        when(moderateVenturesUseCase.listPendingVentures()).thenReturn(List.of());

        mockMvc.perform(get(PENDING_URL).with(tokenWithRole("UCE_ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void studentCannotListPendingVentures() throws Exception {
        mockMvc.perform(get(PENDING_URL).with(tokenWithRole("UCE_STUDENT")))
                .andExpect(status().isForbidden());
        verifyNoInteractions(moderateVenturesUseCase);
    }

    @Test
    void clientCannotListPendingVentures() throws Exception {
        mockMvc.perform(get(PENDING_URL).with(tokenWithRole("UCE_CLIENT")))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousGets401() throws Exception {
        mockMvc.perform(get(PENDING_URL)).andExpect(status().isUnauthorized());
    }

    @Test
    void adminApprovesVenture() throws Exception {
        when(moderateVenturesUseCase.reviewVenture(
                eq(ADMIN_KEYCLOAK_ID), eq(VENTURE_ID), eq(VentureStatus.APPROVED), any()))
                .thenReturn(venture(VentureStatus.APPROVED, null));

        mockMvc.perform(patch(STATUS_URL)
                        .with(tokenWithRole("UCE_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test
    void adminRejectsVentureWithReason() throws Exception {
        when(moderateVenturesUseCase.reviewVenture(
                eq(ADMIN_KEYCLOAK_ID), eq(VENTURE_ID), eq(VentureStatus.REJECTED), eq("Duplicated")))
                .thenReturn(venture(VentureStatus.REJECTED, "Duplicated"));

        mockMvc.perform(patch(STATUS_URL)
                        .with(tokenWithRole("UCE_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"REJECTED\",\"reason\":\"Duplicated\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"))
                .andExpect(jsonPath("$.rejectionReason").value("Duplicated"));
    }

    @Test
    void unknownVentureReturns404() throws Exception {
        when(moderateVenturesUseCase.reviewVenture(any(), any(), any(), any()))
                .thenThrow(new VentureNotFoundException("Venture not found"));

        mockMvc.perform(patch(STATUS_URL)
                        .with(tokenWithRole("UCE_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void alreadyReviewedVentureReturns409() throws Exception {
        when(moderateVenturesUseCase.reviewVenture(any(), any(), any(), any()))
                .thenThrow(new VentureAlreadyReviewedException("Venture was already reviewed: APPROVED"));

        mockMvc.perform(patch(STATUS_URL)
                        .with(tokenWithRole("UCE_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"REJECTED\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLICT"));
    }

    @Test
    void studentCannotReviewVenture() throws Exception {
        mockMvc.perform(patch(STATUS_URL)
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isForbidden());
        verifyNoInteractions(moderateVenturesUseCase);
    }

    @Test
    void anonymousCannotReviewVenture() throws Exception {
        mockMvc.perform(patch(STATUS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isUnauthorized());
    }
}