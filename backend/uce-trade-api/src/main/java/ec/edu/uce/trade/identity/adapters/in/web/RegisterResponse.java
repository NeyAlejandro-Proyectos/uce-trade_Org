package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.RegisteredUserResult;
import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;

@Schema(name = "RegisterResponse", description = "Registered user account details")
public record RegisterResponse(
        @Schema(description = "Internal user UUID")
        UUID id,

        @Schema(description = "Keycloak user identifier")
        String keycloakId,

        @Schema(description = "User's full name", example = "María José Paredes")
        String fullName,

        @Schema(description = "Normalized email address", example = "mjparedes@uce.edu.ec")
        String email,

        @Schema(
                description = "UCE faculty name (null when omitted for CLIENT)",
                example = "Facultad de Ingeniería y Ciencias Aplicadas",
                nullable = true
        )
        String faculty,

        @Schema(description = "Account type", example = "STUDENT")
        AccountType accountType,

        @Schema(description = "Assigned realm role", example = "UCE_STUDENT")
        UserRole role,

        @Schema(description = "Creation timestamp (UTC)")
        Instant createdAt
) {
    public static RegisterResponse from(RegisteredUserResult result) {
        return new RegisterResponse(
                result.id(),
                result.keycloakId(),
                result.fullName(),
                result.email(),
                result.faculty(),
                result.accountType(),
                result.role(),
                result.createdAt()
        );
    }
}
