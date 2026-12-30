package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.application.ListCatalogVenturesUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog/ventures")
@Tag(name = "Catalog Ventures", description = "Public paginated catalog of approved ventures")
public class CatalogController {

    private final ListCatalogVenturesUseCase listCatalogVenturesUseCase;

    public CatalogController(ListCatalogVenturesUseCase listCatalogVenturesUseCase) {
        this.listCatalogVenturesUseCase = listCatalogVenturesUseCase;
    }

    @GetMapping
    @Operation(
            summary = "List approved catalog ventures",
            description = "Returns a paginated list of approved, active ventures ordered by createdAt DESC, id DESC"
    )
    public ResponseEntity<CatalogPageResponse> listVentures(
            @RequestParam(name = "page", required = false) Integer page,
            @RequestParam(name = "size", required = false) Integer size
    ) {
        CatalogPageResponse response = CatalogPageResponse.fromDomain(
                listCatalogVenturesUseCase.execute(page, size)
        );
        return ResponseEntity.ok(response);
    }
}
