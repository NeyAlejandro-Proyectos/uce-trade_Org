package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.shared.config.OpenApiConfig;
import ec.edu.uce.trade.ventures.application.UpdateCommissionUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * {@code PUT /api/v1/admin/config/commission} (US-21, FR-38). {@code SecurityConfig} already
 * restricts {@code /api/v1/admin/**} to {@code UCE_ADMIN}. Reading the value stays in
 * {@code GET /api/v1/config/commission}.
 */
@RestController
@RequestMapping("/api/v1/admin/config/commission")
@Tag(name = "Admin config", description = "Platform commission settings (US-21)")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class AdminCommissionController {

    private final UpdateCommissionUseCase updateCommissionUseCase;

    public AdminCommissionController(UpdateCommissionUseCase updateCommissionUseCase) {
        this.updateCommissionUseCase = updateCommissionUseCase;
    }

    @PutMapping
    @Operation(summary = "Update the platform commission",
            description = "Sets the commission percentage (0 to 100). New ventures and previews use it; "
                    + "ventures that already exist keep the percentage they were created with.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Commission updated"),
            @ApiResponse(responseCode = "400", description = "Value outside 0-100 (code: VALIDATION_ERROR)"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)"),
            @ApiResponse(responseCode = "403", description = "Caller is not a UCE_ADMIN (code: FORBIDDEN)")
    })
    public AdminCommissionResponse update(@RequestBody UpdateCommissionRequest request) {
        return AdminCommissionResponse.from(updateCommissionUseCase.updateCommission(request.commissionPct()));
    }
}