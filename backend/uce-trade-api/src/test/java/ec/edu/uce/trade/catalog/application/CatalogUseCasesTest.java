package ec.edu.uce.trade.catalog.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.Category;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class CatalogUseCasesTest {

    private CatalogQueryPort queryPort;
    private ListCategoriesUseCase listCategoriesUseCase;
    private ListCatalogVenturesUseCase listCatalogVenturesUseCase;

    @BeforeEach
    void setUp() {
        queryPort = mock(CatalogQueryPort.class);
        listCategoriesUseCase = new ListCategoriesUseCase(queryPort);
        listCatalogVenturesUseCase = new ListCatalogVenturesUseCase(queryPort);
    }

    @Test
    void listCategoriesDelegatesToQueryPort() {
        List<Category> expected = List.of(
                new Category(UUID.randomUUID(), "Educación", "educacion", null)
        );
        when(queryPort.findAllCategoriesOrderedByName()).thenReturn(expected);

        List<Category> result = listCategoriesUseCase.execute();

        assertEquals(expected, result);
        verify(queryPort).findAllCategoriesOrderedByName();
    }

    @Test
    void listVenturesAppliesDefaultPageAndSize() {
        CatalogPage expected = new CatalogPage(List.of(), 0L, 0, 0, 20);
        when(queryPort.findApprovedVentures(0, 20)).thenReturn(expected);

        CatalogPage result = listCatalogVenturesUseCase.execute(null, null);

        assertEquals(expected, result);
        verify(queryPort).findApprovedVentures(0, 20);
    }

    @Test
    void listVenturesRejectsInvalidPageOrSize() {
        assertThrows(CatalogValidationException.class, () -> listCatalogVenturesUseCase.execute(-1, 10));
        assertThrows(CatalogValidationException.class, () -> listCatalogVenturesUseCase.execute(0, 0));
        assertThrows(CatalogValidationException.class, () -> listCatalogVenturesUseCase.execute(0, 21));
    }
}
