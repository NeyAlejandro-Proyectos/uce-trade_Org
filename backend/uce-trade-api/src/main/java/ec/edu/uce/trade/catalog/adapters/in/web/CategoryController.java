package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.application.ListCategoriesUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/categories")
@Tag(name = "Catalog Categories", description = "Public venture categories catalog endpoints")
public class CategoryController {

    private final ListCategoriesUseCase listCategoriesUseCase;

    public CategoryController(ListCategoriesUseCase listCategoriesUseCase) {
        this.listCategoriesUseCase = listCategoriesUseCase;
    }

    @GetMapping
    @Operation(summary = "List categories", description = "Returns all venture categories ordered by name")
    public ResponseEntity<CategoryListResponse> listCategories() {
        List<CategoryResponse> items = listCategoriesUseCase.execute().stream()
                .map(CategoryResponse::fromDomain)
                .toList();
        return ResponseEntity.ok(new CategoryListResponse(items));
    }
}
