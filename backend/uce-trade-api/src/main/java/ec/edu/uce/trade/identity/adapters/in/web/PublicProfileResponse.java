package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.PublicProfileResult;
import ec.edu.uce.trade.identity.domain.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.UUID;

@Schema(name = "PublicProfileResponse", description = "Public profile of a user or entrepreneur (no email, no phone)")
public record PublicProfileResponse(
        @Schema(description = "Internal user UUID")
        UUID id,

        @Schema(description = "Full name", example = "Juan Mancero")
        String fullName,

        @Schema(description = "Realm role", example = "UCE_STUDENT")
        UserRole role,

        @Schema(description = "UCE faculty", nullable = true)
        String faculty,

        @Schema(description = "Short biography", nullable = true)
        String bio,

        @Schema(description = "Avatar URL", nullable = true)
        String avatarUrl
) {
    public static PublicProfileResponse from(PublicProfileResult result) {
        return new PublicProfileResponse(
                result.id(),
                result.fullName(),
                result.role(),
                result.faculty(),
                result.bio(),
                result.avatarUrl()
        );
    }
}
