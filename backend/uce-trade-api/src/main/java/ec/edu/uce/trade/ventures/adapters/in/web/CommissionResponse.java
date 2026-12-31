package ec.edu.uce.trade.ventures.adapters.in.web;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(name = "CommissionResponse", description = "Active platform commission (FR-37)")
public record CommissionResponse(
        @Schema(description = "Commission percentage (0 to 100)", example = "10.00")
        BigDecimal commissionPct
) {
}
