package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.ventures.domain.StudentProfileNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
import ec.edu.uce.trade.ventures.domain.VentureAlreadyReviewedException;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureValidationException;
import jakarta.servlet.http.HttpServletRequest;
import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
/**
 * RFC 7807 errors of the Ventures module, with the same shape as the Identity module
 * ({@code code} property: VALIDATION_ERROR, FORBIDDEN, NOT_FOUND, CONFLICT).
 */
@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(assignableTypes = {
        VentureController.class,
        CommissionController.class,
        AdminVentureController.class,
        AdminCommissionController.class
})
public class VentureExceptionHandler {

    @ExceptionHandler(VentureValidationException.class)
    public ProblemDetail handleValidation(VentureValidationException ex, HttpServletRequest request) {
        return problem(HttpStatus.BAD_REQUEST, "Validation Error", ex.getMessage(), "VALIDATION_ERROR", request);
    }

    @ExceptionHandler(VentureAccessDeniedException.class)
    public ProblemDetail handleForbidden(VentureAccessDeniedException ex, HttpServletRequest request) {
        return problem(HttpStatus.FORBIDDEN, "Forbidden", ex.getMessage(), "FORBIDDEN", request);
    }

    @ExceptionHandler({VentureNotFoundException.class, StudentProfileNotFoundException.class})
    public ProblemDetail handleNotFound(RuntimeException ex, HttpServletRequest request) {
        return problem(HttpStatus.NOT_FOUND, "Not Found", ex.getMessage(), "NOT_FOUND", request);
    }

    @ExceptionHandler(VentureAlreadyReviewedException.class)
    public ProblemDetail handleConflict(VentureAlreadyReviewedException ex, HttpServletRequest request) {
        return problem(HttpStatus.CONFLICT, "Conflict", ex.getMessage(), "CONFLICT", request);
    }

    private static ProblemDetail problem(
            HttpStatus status,
            String title,
            String detail,
            String code,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setTitle(title);
        problem.setInstance(URI.create(request.getRequestURI()));
        problem.setProperty("code", code);
        return problem;
    }
}