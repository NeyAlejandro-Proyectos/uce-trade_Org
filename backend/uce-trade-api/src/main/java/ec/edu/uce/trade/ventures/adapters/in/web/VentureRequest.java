package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.ventures.application.VentureCommand;
import ec.edu.uce.trade.ventures.domain.Venture;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;

@Schema(name = "VentureRequest", description = "Data a student sends to create or edit a venture")
public record VentureRequest(
        @Schema(description = "Category UUID", example = "3c99a12b-44d1-4e8a-9123-abcdef123456",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "Category must not be null")
        UUID categoryId,

        @Schema(description = "Title", example = "Custom Brand Identity & Logo Pack",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Title must not be blank")
        @Size(max = Venture.MAX_TITLE_LENGTH, message = "Title must not exceed 150 characters")
        String title,

        @Schema(description = "Description",
                example = "Logo design, color palette, and social media kit for small businesses.",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "Description must not be blank")
        @Size(max = Venture.MAX_DESCRIPTION_LENGTH, message = "Description must not exceed 5000 characters")
        String description,

        @Schema(description = "Price in USD (greater than 0, two decimals)", example = "30.00",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "Price must not be null")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        @DecimalMax(value = "99999.99", message = "Price must not exceed 99999.99")
        @Digits(integer = 5, fraction = 2, message = "Price must have at most 2 decimal places")
        BigDecimal price
) {
    public VentureCommand toCommand() {
        return new VentureCommand(categoryId, title, description, price);
    }
}
