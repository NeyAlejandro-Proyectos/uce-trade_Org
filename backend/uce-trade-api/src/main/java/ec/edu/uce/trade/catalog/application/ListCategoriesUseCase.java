package ec.edu.uce.trade.catalog.application;

import ec.edu.uce.trade.catalog.domain.Category;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ListCategoriesUseCase {

    private final CatalogQueryPort catalogQueryPort;

    public ListCategoriesUseCase(CatalogQueryPort catalogQueryPort) {
        this.catalogQueryPort = catalogQueryPort;
    }

    @Transactional(readOnly = true)
    public List<Category> execute() {
        return catalogQueryPort.findAllCategoriesOrderedByName();
    }
}
