package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.domain.Category;
import java.util.UUID;

public record CategoryResponse(
        UUID id,
        String name,
        String slug,
        String iconUrl
) {
    public static CategoryResponse fromDomain(Category category) {
        return new CategoryResponse(
                category.id(),
                category.name(),
                category.slug(),
                category.iconUrl()
        );
    }
}
