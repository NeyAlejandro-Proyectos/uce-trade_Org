package ec.edu.uce.trade.ventures.adapters.in.web;

import ec.edu.uce.trade.shared.config.OpenApiConfig;
import ec.edu.uce.trade.ventures.application.ManageVenturesUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Student venture management (US-05 / UT-98). Only {@code UCE_STUDENT} accounts can use it
 * and only the owner can edit or delete a venture.
 */
@RestController
@RequestMapping("/api/v1/ventures")
@Tag(name = "Ventures", description = "Create, edit and delete a student's own ventures (US-05)")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class VentureController {

    private final ManageVenturesUseCase manageVenturesUseCase;

    public VentureController(ManageVenturesUseCase manageVenturesUseCase) {
        this.manageVenturesUseCase = manageVenturesUseCase;
    }

    @PostMapping
    @Operation(
            summary = "Create a venture",
            description = "Creates a venture for the authenticated student in PENDING status and returns the "
                    + "applied commission and estimated net earnings."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Venture created",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = VentureResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid data (code: VALIDATION_ERROR)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Caller is not a UCE_STUDENT (code: FORBIDDEN)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<VentureResponse> createVenture(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody VentureRequest request
    ) {
        String subject = JwtCaller.requireStudent(jwt);
        VentureResponse body = VentureResponse.from(manageVenturesUseCase.createVenture(subject, request.toCommand()));
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    /**
     * The Jira task UT-98 names this route {@code /my} and the API Specification (Confluence)
     * names it {@code /me}; both are served until the team keeps only one.
     */
    @GetMapping({"/my", "/me"})
    @Operation(summary = "List my ventures", description = "Lists the authenticated student's ventures, newest first.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Ventures of the student",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = MyVenturesResponse.class))),
            @ApiResponse(responseCode = "403", description = "Caller is not a UCE_STUDENT (code: FORBIDDEN)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public MyVenturesResponse listMyVentures(@AuthenticationPrincipal Jwt jwt) {
        String subject = JwtCaller.requireStudent(jwt);
        return new MyVenturesResponse(manageVenturesUseCase.listMyVentures(subject).stream()
                .map(VentureResponse::from)
                .toList());
    }

    @PutMapping("/{id}")
    @Operation(
            summary = "Update my venture",
            description = "Updates a venture owned by the student. The venture goes back to PENDING for review "
                    + "and the commission is recalculated."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Venture updated",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = VentureResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid data (code: VALIDATION_ERROR)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Not a student or not the owner (code: FORBIDDEN)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Venture not found (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public VentureResponse updateVenture(
            @AuthenticationPrincipal Jwt jwt,
            @Parameter(description = "Venture UUID") @PathVariable("id") UUID id,
            @Valid @RequestBody VentureRequest request
    ) {
        String subject = JwtCaller.requireStudent(jwt);
        return VentureResponse.from(manageVenturesUseCase.updateVenture(subject, id, request.toCommand()));
    }

    @DeleteMapping("/{id}")
    @Operation(
            summary = "Delete my venture",
            description = "Soft-deletes a venture owned by the student: the row is kept with deleted_at and "
                    + "deleted_by, and it no longer appears in any list."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Venture deleted"),
            @ApiResponse(responseCode = "403", description = "Not a student or not the owner (code: FORBIDDEN)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Venture not found (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<Void> deleteVenture(
            @AuthenticationPrincipal Jwt jwt,
            @Parameter(description = "Venture UUID") @PathVariable("id") UUID id
    ) {
        String subject = JwtCaller.requireStudent(jwt);
        manageVenturesUseCase.deleteVenture(subject, id);
        return ResponseEntity.noContent().build();
    }
}
