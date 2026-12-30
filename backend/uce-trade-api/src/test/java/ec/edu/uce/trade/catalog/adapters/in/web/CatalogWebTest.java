package ec.edu.uce.trade.catalog.adapters.in.web;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.catalog.application.CatalogValidationException;
import ec.edu.uce.trade.catalog.application.ListCatalogVenturesUseCase;
import ec.edu.uce.trade.catalog.application.ListCategoriesUseCase;
import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.Category;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class CatalogWebTest {

    private MockMvc mockMvc;
    private ListCategoriesUseCase listCategoriesUseCase;
    private ListCatalogVenturesUseCase listCatalogVenturesUseCase;

    @BeforeEach
    void setUp() {
        listCategoriesUseCase = org.mockito.Mockito.mock(ListCategoriesUseCase.class);
        listCatalogVenturesUseCase = org.mockito.Mockito.mock(ListCatalogVenturesUseCase.class);

        mockMvc = MockMvcBuilders.standaloneSetup(
                        new CategoryController(listCategoriesUseCase),
                        new CatalogController(listCatalogVenturesUseCase)
                )
                .setControllerAdvice(new CatalogExceptionHandler())
                .build();
    }

    @Test
    void categoriesEndpointReturnsOk() throws Exception {
        UUID id = UUID.fromString("4d88b23c-55e2-4f9b-8234-bcdef1234567");
        when(listCategoriesUseCase.execute())
                .thenReturn(List.of(new Category(id, "Software & Tech", "software-tech", null)));

        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].slug").value("software-tech"));
    }

    @Test
    void catalogVenturesEndpointReturnsOk() throws Exception {
        when(listCatalogVenturesUseCase.execute(0, 20))
                .thenReturn(new CatalogPage(List.of(), 0L, 0, 0, 20));

        mockMvc.perform(get("/api/v1/catalog/ventures").param("page", "0").param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size").value(20));
    }

    @Test
    void catalogVenturesValidationErrorReturns400() throws Exception {
        String message = "page must be greater than or equal to 0";
        when(listCatalogVenturesUseCase.execute(-1, null))
                .thenThrow(new CatalogValidationException(message));

        mockMvc.perform(get("/api/v1/catalog/ventures").param("page", "-1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.detail").value(message))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }
}