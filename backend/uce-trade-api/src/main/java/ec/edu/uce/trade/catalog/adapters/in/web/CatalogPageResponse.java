package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.CatalogVentureSummary;
import java.util.List;

public record CatalogPageResponse(
        List<CatalogVentureSummary> items,
        long totalElements,
        int totalPages,
        int page,
        int size
) {
    public static CatalogPageResponse fromDomain(CatalogPage catalogPage) {
        return new CatalogPageResponse(
                catalogPage.items(),
                catalogPage.totalElements(),
                catalogPage.totalPages(),
                catalogPage.page(),
                catalogPage.size()
        );
    }
}
