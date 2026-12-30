package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.application.GetCatalogHomeUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog/home")
@Tag(name = "Catalog Home", description = "Public data of the marketplace Home page")
public class CatalogHomeController {

    private final GetCatalogHomeUseCase getCatalogHomeUseCase;

    public CatalogHomeController(GetCatalogHomeUseCase getCatalogHomeUseCase) {
        this.getCatalogHomeUseCase = getCatalogHomeUseCase;
    }

    @GetMapping
    @Operation(
            summary = "Get the Home page data",
            description = "Returns all the categories and up to 8 approved ventures ordered by sales, rating and creation date"
    )
    public ResponseEntity<CatalogHomeResponse> getHome() {
        return ResponseEntity.ok(CatalogHomeResponse.fromDomain(getCatalogHomeUseCase.execute()));
    }
}