package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.VentureDetails;
import java.math.BigDecimal;
import java.util.UUID;

public record VentureCommand(
        UUID categoryId,
        String title,
        String description,
        BigDecimal price
) {
    public VentureDetails toDetails() {
        return new VentureDetails(categoryId, title, description, price);
    }
}
