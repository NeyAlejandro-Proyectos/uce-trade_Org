package ec.edu.uce.trade.catalog.adapters.in.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.edu.uce.trade.catalog.application.CatalogQueryPort;
import ec.edu.uce.trade.catalog.application.GetCatalogHomeUseCase;
import ec.edu.uce.trade.catalog.domain.CatalogHome;
import ec.edu.uce.trade.catalog.domain.CatalogVentureSummary;
import ec.edu.uce.trade.catalog.domain.Category;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class CatalogHomeWebTest {

    private static final Category DESIGN = new Category(
            UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456"), "Design", "design", null);

    private CatalogQueryPort queryPort;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        queryPort = mock(CatalogQueryPort.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new CatalogHomeController(new GetCatalogHomeUseCase(queryPort)))
                .build();
    }

    @Test
    void returnsTheCategoriesAndTheFeaturedVentures() throws Exception {
        CatalogVentureSummary venture = new CatalogVentureSummary(
                UUID.randomUUID(), "Logo Pack", "Design", new BigDecimal("30.00"), 4.8, null, "APPROVED");
        when(queryPort.findAllCategoriesOrderedByName()).thenReturn(List.of(DESIGN));
        when(queryPort.findFeatured(8)).thenReturn(List.of(venture));

        mockMvc.perform(get("/api/v1/catalog/home"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories[0].slug").value("design"))
                .andExpect(jsonPath("$.featured[0].title").value("Logo Pack"))
                .andExpect(jsonPath("$.featured[0].averageRating").value(4.8));

        verify(queryPort).findFeatured(8);
    }

    @Test
    void returnsTheCategoriesWhenThereAreNoFeaturedVentures() throws Exception {
        when(queryPort.findAllCategoriesOrderedByName()).thenReturn(List.of(DESIGN));
        when(queryPort.findFeatured(8)).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/catalog/home"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories.length()").value(1))
                .andExpect(jsonPath("$.featured").isEmpty());
    }

    @Test
    void usesEmptyListsWhenThereIsNoData() {
        CatalogHome home = new CatalogHome(null, null);

        assertThat(home.categories()).isEmpty();
        assertThat(home.featured()).isEmpty();
    }
}