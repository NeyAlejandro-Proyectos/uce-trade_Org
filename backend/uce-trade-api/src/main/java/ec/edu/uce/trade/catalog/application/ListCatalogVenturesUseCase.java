package ec.edu.uce.trade.catalog.application;

import ec.edu.uce.trade.catalog.domain.CatalogPage;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ListCatalogVenturesUseCase {

    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 20;

    private final CatalogQueryPort catalogQueryPort;

    public ListCatalogVenturesUseCase(CatalogQueryPort catalogQueryPort) {
        this.catalogQueryPort = catalogQueryPort;
    }

    @Transactional(readOnly = true)
    public CatalogPage execute(Integer page, Integer size) {
        int resolvedPage = page == null ? 0 : page;
        int resolvedSize = size == null ? DEFAULT_PAGE_SIZE : size;

        if (resolvedPage < 0) {
            throw new CatalogValidationException("page must be greater than or equal to 0");
        }
        if (resolvedSize < 1 || resolvedSize > MAX_PAGE_SIZE) {
            throw new CatalogValidationException("size must be between 1 and " + MAX_PAGE_SIZE);
        }

        return catalogQueryPort.findApprovedVentures(resolvedPage, resolvedSize);
    }
}
