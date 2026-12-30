package ec.edu.uce.trade.catalog.domain;

import java.util.List;

public record CatalogPage(
        List<CatalogVentureSummary> items,
        long totalElements,
        int totalPages,
        int page,
        int size
) {
    public CatalogPage {
        items = items == null ? List.of() : List.copyOf(items);
    }
}
