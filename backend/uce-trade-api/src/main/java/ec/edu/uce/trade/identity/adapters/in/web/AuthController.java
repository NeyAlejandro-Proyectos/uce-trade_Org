package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.RegisterStudentUseCase;
import ec.edu.uce.trade.identity.application.RegisteredUserResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication & Registration", description = "Identity & Access registration endpoints (M1)")
public class AuthController {

    private final RegisterStudentUseCase registerStudentUseCase;

    public AuthController(RegisterStudentUseCase registerStudentUseCase) {
        this.registerStudentUseCase = registerStudentUseCase;
    }

    @PostMapping("/register")
    @Operation(
            summary = "Register a new UCE student account",
            description = "Validates student data (@uce.edu.ec email, password >= 8 chars, faculty), "
                    + "creates the user in Keycloak with the UCE_STUDENT role, and persists the profile."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Student account created",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = RegisterResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation or domain rule failure (code: VALIDATION_ERROR)",
                    content = @Content(
                            mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Email already registered (code: CONFLICT)",
                    content = @Content(
                            mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)
                    )
            )
    })
    public ResponseEntity<RegisterResponse> registerStudent(@Valid @RequestBody RegisterRequest request) {
        RegisteredUserResult result = registerStudentUseCase.registerStudent(request.toCommand());
        return ResponseEntity.status(HttpStatus.CREATED).body(RegisterResponse.from(result));
    }
}
