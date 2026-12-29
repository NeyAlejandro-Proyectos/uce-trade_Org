package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.domain.AvatarImage;
import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.StorageUnavailableException;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import io.sentry.Sentry;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpServletRequest request
    ) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }

        ProblemDetail problem = buildProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Validation Error",
                "Request validation failed",
                "VALIDATION_ERROR",
                request
        );
        problem.setProperty("errors", fieldErrors);
        return problem;
    }

    @ExceptionHandler({
            IdentityValidationException.class,
            ConstraintViolationException.class,
            HttpMessageNotReadableException.class
    })
    public ProblemDetail handleValidationErrors(RuntimeException ex, HttpServletRequest request) {
        String detail = ex instanceof HttpMessageNotReadableException
                ? "Malformed request payload"
                : ex.getMessage();

        return buildProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Validation Error",
                detail,
                "VALIDATION_ERROR",
                request
        );
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail handleTypeMismatch(MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        return buildProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Validation Error",
                "Invalid value for parameter '" + ex.getName() + "'",
                "VALIDATION_ERROR",
                request
        );
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ProblemDetail handleUserNotFound(UserNotFoundException ex, HttpServletRequest request) {
        return buildProblemDetail(
                HttpStatus.NOT_FOUND,
                "Not Found",
                ex.getMessage(),
                "NOT_FOUND",
                request
        );
    }

    @ExceptionHandler(DuplicateEmailException.class)
    public ProblemDetail handleDuplicateEmail(DuplicateEmailException ex, HttpServletRequest request) {
        return buildProblemDetail(
                HttpStatus.CONFLICT,
                "Conflict",
                ex.getMessage(),
                "CONFLICT",
                request
        );
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ProblemDetail handleMaxUploadSizeExceeded(
            MaxUploadSizeExceededException ex,
            HttpServletRequest request
    ) {
        return buildProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Validation Error",
                AvatarImage.TOO_LARGE_MESSAGE,
                "VALIDATION_ERROR",
                request
        );
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ProblemDetail handleMissingPart(
            MissingServletRequestPartException ex,
            HttpServletRequest request
    ) {
        return buildProblemDetail(
                HttpStatus.BAD_REQUEST,
                "Validation Error",
                "Image file is required",
                "VALIDATION_ERROR",
                request
        );
    }

    @ExceptionHandler(StorageUnavailableException.class)
    public ProblemDetail handleStorageUnavailable(
            StorageUnavailableException ex,
            HttpServletRequest request
    ) {
        return buildProblemDetail(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Service Unavailable",
                ex.getMessage(),
                "STORAGE_UNAVAILABLE",
                request
        );
    }

    // Last-resort handler (UT-135): any unexpected exception becomes an RFC 7807 500 without
    // exposing internal details. Security and framework errors keep their own status.
    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex, HttpServletRequest request) throws Exception {
        if (ex instanceof AuthenticationException || ex instanceof AccessDeniedException) {
            throw ex;
        }
        if (ex instanceof ErrorResponse errorResponse) {
            ProblemDetail problem = errorResponse.getBody();
            problem.setInstance(URI.create(request.getRequestURI()));
            return problem;
        }

        log.error("Unhandled exception on {} {}", request.getMethod(), request.getRequestURI(), ex);
        Sentry.captureException(ex);
        return buildProblemDetail(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                "An unexpected error occurred. Please try again later.",
                "INTERNAL_ERROR",
                request
        );
    }

    private ProblemDetail buildProblemDetail(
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
