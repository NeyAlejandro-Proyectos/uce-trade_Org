package ec.edu.uce.trade.catalog.application;

import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.Category;
import java.util.List;

public interface CatalogQueryPort {

    List<Category> findAllCategoriesOrderedByName();

    CatalogPage findApprovedVentures(int page, int size);
}
