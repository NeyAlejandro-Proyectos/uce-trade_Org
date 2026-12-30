package ec.edu.uce.trade.catalog.domain;
import java.util.List;

public record CatalogHome (List<Category> categories, List<CatalogVentureSummary> featured) {

    public CatalogHome {
        categories = categories == null ? List.of() : List.copyOf(categories);
        featured = featured == null ? List.of() : List.copyOf(featured);
    }
}