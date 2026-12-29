package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.application.CatalogValidationException;
import java.time.OffsetDateTime;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(basePackages = "ec.edu.uce.trade.catalog.adapters.in.web")
public class CatalogExceptionHandler {

    @ExceptionHandler(CatalogValidationException.class)
    public ResponseEntity<?> handleValidation(CatalogValidationException ex) {
        Map<String, Object> body = Map.of(
                "code", "VALIDATION_ERROR",
                "message", ex.getMessage(),
                "timestamp", OffsetDateTime.now().toString()
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }
}
