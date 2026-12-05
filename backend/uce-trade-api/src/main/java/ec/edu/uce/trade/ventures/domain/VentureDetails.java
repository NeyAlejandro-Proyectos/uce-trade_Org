package ec.edu.uce.trade.ventures.domain;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Fields a student fills in when creating or editing a venture.
 */
public record VentureDetails(
        UUID categoryId,
        String title,
        String description,
        BigDecimal price
) {
}
