package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.domain.CatalogHome;
import ec.edu.uce.trade.catalog.domain.CatalogVentureSummary;
import java.util.List;

public record CatalogHomeResponse(List<CategoryResponse> categories, List<CatalogVentureSummary> featured) {

    public static CatalogHomeResponse fromDomain(CatalogHome home) {
        return new CatalogHomeResponse(
                home.categories().stream().map(CategoryResponse::fromDomain).toList(),
                home.featured()
        );
    }
}