package ec.edu.uce.trade.catalog.domain;

import java.util.UUID;

public record Category(
        UUID id,
        String name,
        String slug,
        String iconUrl
) {
}
