package ec.edu.uce.trade.ventures.adapters.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.identity.adapters.in.web.GlobalExceptionHandler;
import ec.edu.uce.trade.identity.adapters.in.web.SecurityConfig;
import ec.edu.uce.trade.ventures.application.GetCurrentCommissionUseCase;
import ec.edu.uce.trade.ventures.application.ManageVenturesUseCase;
import ec.edu.uce.trade.ventures.application.VentureCommand;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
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

@WebMvcTest(controllers = {VentureController.class, CommissionController.class})
@Import({SecurityConfig.class, GlobalExceptionHandler.class, VentureExceptionHandler.class})
class VentureControllerTest {

    private static final String KEYCLOAK_ID = "kc-student-1";
    private static final UUID STUDENT_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final UUID VENTURE_ID = UUID.fromString("a1b2c3d4-5678-90ab-cdef-112233445566");
    private static final UUID CATEGORY_ID = UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456");

    private static final String VALID_BODY = """
            {
              "categoryId": "3c99a12b-44d1-4e8a-9123-abcdef123456",
              "title": "Custom Brand Identity & Logo Pack",
              "description": "Logo design, color palette, and social media kit for small businesses.",
              "price": 30.00
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ManageVenturesUseCase manageVenturesUseCase;

    @MockitoBean
    private GetCurrentCommissionUseCase getCurrentCommissionUseCase;

    /**
     * Token as Keycloak issues it (realm_access.roles) with the authorities that
     * KeycloakRealmRoleConverter (UT-109) derives from it.
     */
    private static JwtRequestPostProcessor tokenWithRole(String role) {
        return jwt()
                .jwt(token -> token
                        .subject(KEYCLOAK_ID)
                        .claim("realm_access", Map.of("roles", List.of(role))))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    private static Venture venture(VentureStatus status) {
        return new Venture(
                VENTURE_ID, STUDENT_ID, CATEGORY_ID,
                "Custom Brand Identity & Logo Pack",
                "Logo design, color palette, and social media kit for small businesses.",
                new BigDecimal("30.00"), new BigDecimal("10.00"), new BigDecimal("27.00"),
                status, null, Instant.parse("2026-11-25T01:32:00Z"), null
        );
    }

    @Test
    void studentCreatesVentureAndGets201WithCommissionPreview() throws Exception {
        when(manageVenturesUseCase.createVenture(eq(KEYCLOAK_ID), any(VentureCommand.class)))
                .thenReturn(venture(VentureStatus.PENDING));

        mockMvc.perform(post("/api/v1/ventures")
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(VENTURE_ID.toString()))
                .andExpect(jsonPath("$.studentId").value(STUDENT_ID.toString()))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.appliedCommissionPct").value(10.00))
                .andExpect(jsonPath("$.estimatedNetEarnings").value(27.00));
    }

    @Test
    void clientCannotCreateVenture() throws Exception {
        mockMvc.perform(post("/api/v1/ventures")
                        .with(tokenWithRole("UCE_CLIENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        verify(manageVenturesUseCase, never()).createVenture(anyString(), any(VentureCommand.class));
    }

    @Test
    void requestWithoutTokenIsRejected() throws Exception {
        mockMvc.perform(post("/api/v1/ventures")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().is4xxClientError());

        verify(manageVenturesUseCase, never()).createVenture(anyString(), any(VentureCommand.class));
    }

    @Test
    void priceOfZeroReturns400() throws Exception {
        String body = """
                {
                  "categoryId": "3c99a12b-44d1-4e8a-9123-abcdef123456",
                  "title": "Logo Pack",
                  "description": "Logo design",
                  "price": 0
                }
                """;

        mockMvc.perform(post("/api/v1/ventures")
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors.price").exists());
    }

    @Test
    void missingRequiredFieldsReturn400() throws Exception {
        mockMvc.perform(post("/api/v1/ventures")
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.categoryId").exists())
                .andExpect(jsonPath("$.errors.title").exists())
                .andExpect(jsonPath("$.errors.description").exists())
                .andExpect(jsonPath("$.errors.price").exists());
    }

    @Test
    void listMyVenturesWorksOnMyAndMeRoutes() throws Exception {
        when(manageVenturesUseCase.listMyVentures(KEYCLOAK_ID)).thenReturn(List.of(venture(VentureStatus.PENDING)));

        for (String path : new String[] {"/api/v1/ventures/my", "/api/v1/ventures/me"}) {
            mockMvc.perform(get(path).with(tokenWithRole("UCE_STUDENT")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.items.length()").value(1))
                    .andExpect(jsonPath("$.items[0].title").value("Custom Brand Identity & Logo Pack"));
        }
    }

    @Test
    void ownerUpdatesVentureAndGets200() throws Exception {
        when(manageVenturesUseCase.updateVenture(eq(KEYCLOAK_ID), eq(VENTURE_ID), any(VentureCommand.class)))
                .thenReturn(venture(VentureStatus.PENDING));

        mockMvc.perform(put("/api/v1/ventures/" + VENTURE_ID)
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void nonOwnerUpdateReturns403() throws Exception {
        when(manageVenturesUseCase.updateVenture(eq(KEYCLOAK_ID), eq(VENTURE_ID), any(VentureCommand.class)))
                .thenThrow(new VentureAccessDeniedException("Only the owner can change this venture"));

        mockMvc.perform(put("/api/v1/ventures/" + VENTURE_ID)
                        .with(tokenWithRole("UCE_STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void ownerDeletesVentureAndGets204() throws Exception {
        mockMvc.perform(delete("/api/v1/ventures/" + VENTURE_ID).with(tokenWithRole("UCE_STUDENT")))
                .andExpect(status().isNoContent());

        verify(manageVenturesUseCase).deleteVenture(KEYCLOAK_ID, VENTURE_ID);
    }

    @Test
    void deletingMissingVentureReturns404() throws Exception {
        doThrow(new VentureNotFoundException("Venture not found: " + VENTURE_ID))
                .when(manageVenturesUseCase).deleteVenture(KEYCLOAK_ID, VENTURE_ID);

        mockMvc.perform(delete("/api/v1/ventures/" + VENTURE_ID).with(tokenWithRole("UCE_STUDENT")))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void clientCannotDeleteVenture() throws Exception {
        mockMvc.perform(delete("/api/v1/ventures/" + VENTURE_ID).with(tokenWithRole("UCE_CLIENT")))
                .andExpect(status().isForbidden());

        verify(manageVenturesUseCase, never()).deleteVenture(anyString(), any(UUID.class));
    }

    @Test
    void invalidVentureIdReturns400() throws Exception {
        mockMvc.perform(delete("/api/v1/ventures/not-a-uuid").with(tokenWithRole("UCE_STUDENT")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void commissionEndpointReturnsCurrentPercentage() throws Exception {
        when(getCurrentCommissionUseCase.getCurrentCommissionPct()).thenReturn(new BigDecimal("10.00"));

        mockMvc.perform(get("/api/v1/config/commission").with(tokenWithRole("UCE_STUDENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.commissionPct").value(10.00));
    }
}
