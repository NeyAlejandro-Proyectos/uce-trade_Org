package ec.edu.uce.trade.catalog.adapters.in.web;

import ec.edu.uce.trade.catalog.application.CatalogValidationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(basePackages = "ec.edu.uce.trade.catalog.adapters.in.web")
public class CatalogExceptionHandler {

    @ExceptionHandler(CatalogValidationException.class)
    public ProblemDetail handleValidation(CatalogValidationException ex) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
    problem.setTitle("Validation Error");
    problem.setProperty("code", "VALIDATION_ERROR");
    return problem;
}
}
