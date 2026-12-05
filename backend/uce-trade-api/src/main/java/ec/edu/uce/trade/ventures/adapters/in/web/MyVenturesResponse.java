package ec.edu.uce.trade.ventures.adapters.in.web;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(name = "MyVenturesResponse", description = "Ventures of the authenticated student, newest first")
public record MyVenturesResponse(
        @Schema(description = "Ventures that are not deleted")
        List<VentureResponse> items
) {
}
