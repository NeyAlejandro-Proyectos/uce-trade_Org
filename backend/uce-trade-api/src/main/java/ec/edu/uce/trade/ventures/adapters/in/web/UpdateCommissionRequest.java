package ec.edu.uce.trade.ventures.adapters.in.web;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(name = "UpdateCommissionRequest", description = "New platform commission")
public record UpdateCommissionRequest(
        @Schema(description = "Commission percentage, 0 to 100 with at most 2 decimals", example = "12.50")
        BigDecimal commissionPct
) {
}