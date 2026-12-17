package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Schema(name = "VentureResponse", description = "Venture with its commission and net earnings preview")
public record VentureResponse(
        @Schema(description = "Venture UUID")
        UUID id,

        @Schema(description = "Owner (users.id)")
        UUID studentId,

        @Schema(description = "Category UUID")
        UUID categoryId,

        @Schema(description = "Title", example = "Custom Brand Identity & Logo Pack")
        String title,

        @Schema(description = "Description")
        String description,

        @Schema(description = "Price in USD", example = "30.00")
        BigDecimal price,

        @Schema(description = "Platform commission applied (%)", example = "10.00")
        BigDecimal appliedCommissionPct,

        @Schema(description = "Price minus commission", example = "27.00")
        BigDecimal estimatedNetEarnings,

        @Schema(description = "Moderation status", example = "PENDING")
        VentureStatus status,

        @Schema(description = "Reason given by the admin when rejected", nullable = true)
        String rejectionReason,

        @Schema(description = "Creation timestamp (UTC)")
        Instant createdAt,

        @Schema(description = "Last update timestamp (UTC)", nullable = true)
        Instant updatedAt
) {
    public static VentureResponse from(Venture venture) {
        return new VentureResponse(
                venture.id(),
                venture.studentId(),
                venture.categoryId(),
                venture.title(),
                venture.description(),
                venture.price(),
                venture.appliedCommissionPct(),
                venture.estimatedNetEarnings(),
                venture.status(),
                venture.rejectionReason(),
                venture.createdAt(),
                venture.updatedAt()
        );
    }
}
