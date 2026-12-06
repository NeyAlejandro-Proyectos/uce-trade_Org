package ec.edu.uce.trade.identity.adapters.in.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

/**
 * Writes RFC 7807 bodies for errors raised by Spring Security before a controller runs:
 * 401 {@code UNAUTHORIZED} (missing, invalid or expired token) and 403 {@code FORBIDDEN}
 * (valid token with the wrong role). Same shape as {@link GlobalExceptionHandler}.
 */
final class SecurityProblemResponses {

    private SecurityProblemResponses() {
    }

    static AuthenticationEntryPoint unauthorized(ObjectMapper objectMapper) {
        return (request, response, exception) -> write(
                objectMapper,
                request,
                response,
                HttpStatus.UNAUTHORIZED,
                "Unauthorized",
                "A valid Keycloak access token is required",
                "UNAUTHORIZED"
        );
    }

    static AccessDeniedHandler forbidden(ObjectMapper objectMapper) {
        return (request, response, exception) -> write(
                objectMapper,
                request,
                response,
                HttpStatus.FORBIDDEN,
                "Forbidden",
                "Your role is not allowed to perform this action",
                "FORBIDDEN"
        );
    }

    private static void write(
            ObjectMapper objectMapper,
            HttpServletRequest request,
            HttpServletResponse response,
            HttpStatus status,
            String title,
            String detail,
            String code
    ) throws IOException {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("type", "about:blank");
        body.put("title", title);
        body.put("status", status.value());
        body.put("detail", detail);
        body.put("instance", request.getRequestURI());
        body.put("code", code);

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        if (status == HttpStatus.UNAUTHORIZED) {
            response.setHeader("WWW-Authenticate", "Bearer");
        }
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
