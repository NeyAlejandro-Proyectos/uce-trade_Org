package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.UpdateMyProfileCommand;
import ec.edu.uce.trade.identity.domain.UserProfile;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(name = "UpdateProfileRequest", description = "Editable fields of the authenticated user's profile")
public record UpdateProfileRequest(
        @Schema(description = "Full name", example = "Juan Mancero", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Full name must not be blank")
        @Size(max = UserProfile.MAX_FULL_NAME_LENGTH, message = "Full name must not exceed 150 characters")
        String fullName,

        @Schema(
                description = "UCE faculty (required for student accounts)",
                example = "Facultad de Ingenieria y Ciencias Aplicadas",
                nullable = true
        )
        @Size(max = UserProfile.MAX_FACULTY_LENGTH, message = "Faculty must not exceed 150 characters")
        String faculty,

        @Schema(
                description = "Short biography",
                example = "Student entrepreneur building web and mobile solutions.",
                nullable = true
        )
        @Size(max = UserProfile.MAX_BIO_LENGTH, message = "Bio must not exceed 500 characters")
        String bio,

        @Schema(description = "Private phone number, only visible to the owner", example = "+593991234567", nullable = true)
        @Pattern(regexp = UserProfile.PHONE_REGEX, message = "Phone must have 7 to 15 digits and may start with +")
        String phone,

        @Schema(
                description = "HTTPS URL of the avatar image",
                example = "https://cdn.ucetrade.edu.ec/avatars/juan.png",
                nullable = true
        )
        @Size(max = UserProfile.MAX_AVATAR_URL_LENGTH, message = "Avatar URL must not exceed 500 characters")
        String avatarUrl
) {
    public UpdateMyProfileCommand toCommand() {
        return new UpdateMyProfileCommand(fullName, faculty, bio, phone, avatarUrl);
    }
}
