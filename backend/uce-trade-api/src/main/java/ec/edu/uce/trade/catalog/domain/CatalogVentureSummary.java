package ec.edu.uce.trade.catalog.domain;

import java.math.BigDecimal;
import java.util.UUID;

public record CatalogVentureSummary(
        UUID id,
        String title,
        String categoryName,
        BigDecimal price,
        Double averageRating,
        String thumbnailUrl,
        String status
) {
}
