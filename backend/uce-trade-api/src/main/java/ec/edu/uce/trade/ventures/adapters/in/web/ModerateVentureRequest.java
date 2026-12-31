package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.ventures.domain.VentureStatus;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ModerateVentureRequest", description = "Admin decision on a pending venture")
public record ModerateVentureRequest(
        @Schema(description = "New status: APPROVED or REJECTED", example = "REJECTED")
        VentureStatus status,

        @Schema(description = "Optional rejection reason (max 500 characters)", nullable = true)
        String reason
) {
}