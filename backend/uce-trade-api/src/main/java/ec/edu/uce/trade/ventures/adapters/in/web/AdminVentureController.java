package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.shared.config.OpenApiConfig;
import ec.edu.uce.trade.ventures.application.ModerateVenturesUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin moderation of ventures (US-16, FR-06, FR-07). {@code SecurityConfig} already
 * restricts {@code /api/v1/admin/**} to {@code UCE_ADMIN}.
 */
@RestController
@RequestMapping("/api/v1/admin/ventures")
@Tag(name = "Admin ventures", description = "Review pending ventures (US-16)")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class AdminVentureController {

    private final ModerateVenturesUseCase moderateVenturesUseCase;

    public AdminVentureController(ModerateVenturesUseCase moderateVenturesUseCase) {
        this.moderateVenturesUseCase = moderateVenturesUseCase;
    }

    @GetMapping("/pending")
    @Operation(summary = "List pending ventures", description = "Ventures waiting for review, oldest first. Empty list if none.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pending ventures"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)"),
            @ApiResponse(responseCode = "403", description = "Caller is not a UCE_ADMIN (code: FORBIDDEN)")
    })
    public List<VentureResponse> listPending() {
        return moderateVenturesUseCase.listPendingVentures().stream()
                .map(VentureResponse::from)
                .toList();
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Approve or reject a venture",
            description = "Sets APPROVED or REJECTED on a PENDING venture and records the admin, date and time (FR-30).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Venture reviewed"),
            @ApiResponse(responseCode = "400", description = "Invalid status or reason (code: VALIDATION_ERROR)"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)"),
            @ApiResponse(responseCode = "403", description = "Caller is not a UCE_ADMIN (code: FORBIDDEN)"),
            @ApiResponse(responseCode = "404", description = "Venture not found (code: NOT_FOUND)"),
            @ApiResponse(responseCode = "409", description = "Venture already reviewed (code: CONFLICT)")
    })
    public VentureResponse review(
            @PathVariable UUID id,
            @RequestBody ModerateVentureRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String adminId = JwtCaller.subjectOf(jwt);
        return VentureResponse.from(
                moderateVenturesUseCase.reviewVenture(adminId, id, request.status(), request.reason())
        );
    }
}