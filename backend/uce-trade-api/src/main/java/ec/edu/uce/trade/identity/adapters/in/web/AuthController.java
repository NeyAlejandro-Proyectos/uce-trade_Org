package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.LogoutCommand;
import ec.edu.uce.trade.identity.application.LogoutUseCase;
import ec.edu.uce.trade.identity.application.RegisterClientUseCase;
import ec.edu.uce.trade.identity.application.RegisterStudentCommand;
import ec.edu.uce.trade.identity.application.RegisterStudentUseCase;
import ec.edu.uce.trade.identity.application.RegisteredUserResult;
import ec.edu.uce.trade.identity.application.SyncUserCommand;
import ec.edu.uce.trade.identity.application.SyncUserUseCase;
import ec.edu.uce.trade.identity.application.UserProfileResult;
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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication & Registration", description = "Identity & Access registration, sync, and logout endpoints")
public class AuthController {

    private final RegisterStudentUseCase registerStudentUseCase;
    private final RegisterClientUseCase registerClientUseCase;
    private final SyncUserUseCase syncUserUseCase;
    private final LogoutUseCase logoutUseCase;

    public AuthController(
            RegisterStudentUseCase registerStudentUseCase,
            RegisterClientUseCase registerClientUseCase,
            SyncUserUseCase syncUserUseCase,
            LogoutUseCase logoutUseCase
    ) {
        this.registerStudentUseCase = registerStudentUseCase;
        this.registerClientUseCase = registerClientUseCase;
        this.syncUserUseCase = syncUserUseCase;
        this.logoutUseCase = logoutUseCase;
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

    @PostMapping("/sync")
    @Operation(
            summary = "Synchronize authenticated Keycloak user into PostgreSQL",
            description = "Idempotently creates or updates the local user profile from validated Keycloak JWT claims."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User synchronized"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid Bearer JWT")
    })
    public ResponseEntity<UserProfileResponse> sync(@AuthenticationPrincipal Jwt jwt) {
        UserProfileResult result = syncUserUseCase.syncUser(toSyncCommand(jwt));
        return ResponseEntity.ok(UserProfileResponse.from(result));
    }

    @PostMapping("/logout")
    @Operation(
            summary = "Invalidate Keycloak session and revoke current token",
            description = "Logs out the authenticated user in Keycloak and revokes the current token/session ID."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Session invalidated"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid Bearer JWT")
    })
    public ResponseEntity<Void> logout(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody(required = false) LogoutRequest request
    ) {
        String refreshToken = request != null ? request.refreshToken() : null;
        LogoutCommand command = new LogoutCommand(
                jwt.getSubject(),
                jwt.getClaimAsString("sid"),
                jwt.getId(),
                refreshToken,
                jwt.getExpiresAt()
        );
        logoutUseCase.logout(command);
        return ResponseEntity.noContent().build();
    }

    static SyncUserCommand toSyncCommand(Jwt jwt) {
        String fullName = jwt.getClaimAsString("name");
        if (fullName == null || fullName.isBlank()) {
            String givenName = jwt.getClaimAsString("given_name");
            String familyName = jwt.getClaimAsString("family_name");
            String combined = ((givenName != null ? givenName : "") + " " + (familyName != null ? familyName : "")).trim();
            fullName = combined.isBlank() ? jwt.getClaimAsString("preferred_username") : combined;
        }
        return new SyncUserCommand(
                jwt.getSubject(),
                fullName,
                jwt.getClaimAsString("email"),
                jwt.getClaimAsString("faculty"),
                KeycloakJwtAuthenticationConverter.resolvePrimaryRole(jwt)
        );
    }
}