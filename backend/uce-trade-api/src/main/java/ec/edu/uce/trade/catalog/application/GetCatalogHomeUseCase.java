package ec.edu.uce.trade.catalog.application;

import ec.edu.uce.trade.catalog.domain.CatalogHome;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GetCatalogHomeUseCase {

    public static final int MAX_FEATURED_VENTURES = 8;

    private final CatalogQueryPort catalogQueryPort;

    public GetCatalogHomeUseCase(CatalogQueryPort catalogQueryPort) {
        this.catalogQueryPort = catalogQueryPort;
    }

    @Transactional(readOnly = true)
    public CatalogHome execute() {
        return new CatalogHome(
                catalogQueryPort.findAllCategoriesOrderedByName(),
                catalogQueryPort.findFeatured(MAX_FEATURED_VENTURES)
        );
    }
}