package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.MyProfileResult;
import ec.edu.uce.trade.identity.domain.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;

@Schema(name = "MyProfileResponse", description = "Full profile of the authenticated user, including private fields")
public record MyProfileResponse(
        @Schema(description = "Internal user UUID")
        UUID id,

        @Schema(description = "Email address", example = "jmancero@uce.edu.ec")
        String email,

        @Schema(description = "Realm role", example = "UCE_STUDENT")
        UserRole role,

        @Schema(description = "Full name", example = "Juan Mancero")
        String fullName,

        @Schema(description = "UCE faculty", example = "Facultad de Ingenieria y Ciencias Aplicadas", nullable = true)
        String faculty,

        @Schema(description = "Short biography", nullable = true)
        String bio,

        @Schema(description = "Private phone number", example = "+593991234567", nullable = true)
        String phone,

        @Schema(description = "Avatar URL", nullable = true)
        String avatarUrl,

        @Schema(description = "Last update timestamp (UTC)")
        Instant updatedAt
) {
    public static MyProfileResponse from(MyProfileResult result) {
        return new MyProfileResponse(
                result.id(),
                result.email(),
                result.role(),
                result.fullName(),
                result.faculty(),
                result.bio(),
                result.phone(),
                result.avatarUrl(),
                result.updatedAt()
        );
    }
}
