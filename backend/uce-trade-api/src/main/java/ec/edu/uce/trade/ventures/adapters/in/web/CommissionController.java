package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.shared.config.OpenApiConfig;
import ec.edu.uce.trade.ventures.application.GetCurrentCommissionUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * {@code GET /api/v1/config/commission} (API Specification 3.2): lets the venture form
 * show price, commission and net earnings before the student submits (FR-37).
 */
@RestController
@Tag(name = "Ventures", description = "Create, edit and delete a student's own ventures (US-05)")
public class CommissionController {

    private final GetCurrentCommissionUseCase getCurrentCommissionUseCase;

    public CommissionController(GetCurrentCommissionUseCase getCurrentCommissionUseCase) {
        this.getCurrentCommissionUseCase = getCurrentCommissionUseCase;
    }

    @GetMapping("/api/v1/config/commission")
    @Operation(summary = "Get the platform commission", description = "Returns the active commission percentage.")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    public CommissionResponse getCommission() {
        return new CommissionResponse(getCurrentCommissionUseCase.getCurrentCommissionPct());
    }
}
