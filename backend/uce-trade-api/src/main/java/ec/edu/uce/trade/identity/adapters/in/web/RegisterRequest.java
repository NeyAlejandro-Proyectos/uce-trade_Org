package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.RegisterStudentCommand;
import ec.edu.uce.trade.identity.domain.AccountType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "RegisterRequest", description = "Request payload for registering a UCE student account")
public record RegisterRequest(
        @Schema(description = "Student's full name", example = "María José Paredes")
        @NotBlank(message = "Full name is required")
        @Size(max = 150, message = "Full name must not exceed 150 characters")
        String fullName,

        @Schema(description = "Institutional UCE email address (@uce.edu.ec)", example = "mjparedes@uce.edu.ec")
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be a valid email address")
        @Size(max = 255, message = "Email must not exceed 255 characters")
        String email,

        @Schema(description = "Account password (minimum 8 characters)", example = "Str0ngPass!", format = "password")
        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 128, message = "Password must be between 8 and 128 characters")
        String password,

        @Schema(description = "UCE faculty name", example = "Facultad de Ingeniería y Ciencias Aplicadas")
        @NotBlank(message = "Faculty is required")
        @Size(max = 150, message = "Faculty must not exceed 150 characters")
        String faculty,

        @Schema(
                description = "Account type (defaults to STUDENT; must be STUDENT for this endpoint)",
                example = "STUDENT",
                defaultValue = "STUDENT"
        )
        AccountType accountType
) {
    public RegisterStudentCommand toCommand() {
        return new RegisterStudentCommand(
                fullName,
                email,
                password,
                faculty,
                accountType != null ? accountType : AccountType.STUDENT
        );
    }
}
