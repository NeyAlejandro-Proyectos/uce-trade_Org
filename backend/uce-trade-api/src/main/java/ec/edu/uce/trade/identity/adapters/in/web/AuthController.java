package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.RegisterClientUseCase;
import ec.edu.uce.trade.identity.application.RegisterStudentCommand;
import ec.edu.uce.trade.identity.application.RegisterStudentUseCase;
import ec.edu.uce.trade.identity.application.RegisteredUserResult;
import ec.edu.uce.trade.identity.domain.AccountType;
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
    private final RegisterClientUseCase registerClientUseCase;

    public AuthController(
            RegisterStudentUseCase registerStudentUseCase,
            RegisterClientUseCase registerClientUseCase
    ) {
        this.registerStudentUseCase = registerStudentUseCase;
        this.registerClientUseCase = registerClientUseCase;
    }

    @PostMapping("/register")
    @Operation(
            summary = "Register a new UCE student or client account",
            description = "Routes registration by accountType (defaults to STUDENT). For STUDENT, validates "
                    + "@uce.edu.ec email, password >= 8 chars, and faculty, creating the user in Keycloak with "
                    + "the UCE_STUDENT role. For CLIENT, rejects @uce.edu.ec emails, allows optional faculty, and "
                    + "creates the user in Keycloak with the UCE_CLIENT role."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "User account created",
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
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        RegisterStudentCommand command = request.toCommand();
        RegisteredUserResult result = command.accountType() == AccountType.CLIENT
                ? registerClientUseCase.registerClient(command)
                : registerStudentUseCase.registerStudent(command);
        return ResponseEntity.status(HttpStatus.CREATED).body(RegisterResponse.from(result));
    }
}
