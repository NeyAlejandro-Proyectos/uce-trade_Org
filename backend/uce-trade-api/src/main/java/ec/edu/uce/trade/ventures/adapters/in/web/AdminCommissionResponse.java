package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.Instant;

@Schema(name = "AdminCommissionResponse", description = "Platform commission after an admin update")
public record AdminCommissionResponse(
        @Schema(description = "Commission percentage (0 to 100)", example = "12.50")
        BigDecimal commissionPct,

        @Schema(description = "Last update timestamp (UTC)", nullable = true)
        Instant updatedAt
) {
    public static AdminCommissionResponse from(PlatformCommission commission) {
        return new AdminCommissionResponse(commission.commissionPct(), commission.updatedAt());
    }
}