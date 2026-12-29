package ec.edu.uce.trade.identity.adapters.in.web;

import ec.edu.uce.trade.identity.application.GetMyProfileUseCase;
import ec.edu.uce.trade.identity.application.GetPublicProfileUseCase;
import ec.edu.uce.trade.identity.application.RemoveAvatarUseCase;
import ec.edu.uce.trade.identity.application.UpdateMyProfileUseCase;
import ec.edu.uce.trade.identity.application.UploadAvatarUseCase;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.shared.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/**
 * User profile endpoints (US-04 / UT-96). The caller is always taken from the JWT
 * {@code sub} claim, so a user can only read and edit their own private profile.
 */
@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "User Profiles", description = "View and edit user profiles (US-04)")
public class UserController {

    private final GetMyProfileUseCase getMyProfileUseCase;
    private final UpdateMyProfileUseCase updateMyProfileUseCase;
    private final GetPublicProfileUseCase getPublicProfileUseCase;
    private final UploadAvatarUseCase uploadAvatarUseCase;
    private final RemoveAvatarUseCase removeAvatarUseCase;

    public UserController(
            GetMyProfileUseCase getMyProfileUseCase,
            UpdateMyProfileUseCase updateMyProfileUseCase,
            GetPublicProfileUseCase getPublicProfileUseCase,
            UploadAvatarUseCase uploadAvatarUseCase,
            RemoveAvatarUseCase removeAvatarUseCase
    ) {
        this.getMyProfileUseCase = getMyProfileUseCase;
        this.updateMyProfileUseCase = updateMyProfileUseCase;
        this.getPublicProfileUseCase = getPublicProfileUseCase;
        this.uploadAvatarUseCase = uploadAvatarUseCase;
        this.removeAvatarUseCase = removeAvatarUseCase;
    }

    @GetMapping("/me")
    @Operation(
            summary = "Get my profile",
            description = "Returns the authenticated user's full profile, including private fields such as phone."
    )
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profile found",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = MyProfileResponse.class))),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "User not synced yet (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public MyProfileResponse getMyProfile(@AuthenticationPrincipal Jwt jwt) {
        return MyProfileResponse.from(getMyProfileUseCase.getMyProfile(subjectOf(jwt)));
    }

    @PutMapping("/me")
    @Operation(
            summary = "Update my profile",
            description = "Updates the authenticated user's own profile. Email, role and account type cannot be changed."
    )
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profile updated",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = MyProfileResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid data (code: VALIDATION_ERROR)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "User not synced yet (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public MyProfileResponse updateMyProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return MyProfileResponse.from(
                updateMyProfileUseCase.updateMyProfile(subjectOf(jwt), request.toCommand())
        );
    }

    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(
            summary = "Upload my profile photo",
            description = "Accepts a JPEG, PNG, or WebP image up to 2 MB, validates magic bytes, stores it in object storage, and updates avatarUrl."
    )
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Avatar uploaded",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = MyProfileResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid image type or size > 2 MB (code: VALIDATION_ERROR)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "User not synced yet (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "503", description = "Object storage unavailable (code: STORAGE_UNAVAILABLE)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public MyProfileResponse uploadMyAvatar(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) {
        if (file == null || file.isEmpty()) {
            throw new IdentityValidationException("Image file is required");
        }
        try {
            return MyProfileResponse.from(
                    uploadAvatarUseCase.uploadAvatar(subjectOf(jwt), file.getBytes())
            );
        } catch (IOException ex) {
            throw new IdentityValidationException("Could not read uploaded image file");
        }
    }

    @DeleteMapping("/me/avatar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(
            summary = "Remove my profile photo",
            description = "Removes the authenticated user's profile photo from object storage and sets avatarUrl to null."
    )
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Avatar removed"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid token (code: UNAUTHORIZED)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "User not synced yet (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public void removeMyAvatar(@AuthenticationPrincipal Jwt jwt) {
        removeAvatarUseCase.removeAvatar(subjectOf(jwt));
    }

    /**
     * Public profile, {@code GET /api/v1/users/{id}} (API Specification 3.1). No token needed.
     */
    @GetMapping("/{id}")
    @Operation(
            summary = "Get a public profile",
            description = "Returns the public profile of a user or entrepreneur. Email and phone are never included."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Public profile found",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = PublicProfileResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid user ID (code: VALIDATION_ERROR)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "User not found (code: NOT_FOUND)",
                    content = @Content(mediaType = "application/problem+json",
                            schema = @Schema(implementation = ProblemDetail.class)))
    })
    public PublicProfileResponse getPublicProfile(
            @Parameter(description = "User UUID") @PathVariable("id") UUID id
    ) {
        return PublicProfileResponse.from(getPublicProfileUseCase.getPublicProfile(id));
    }

    private static String subjectOf(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null || jwt.getSubject().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "A valid Keycloak access token is required");
        }
        return jwt.getSubject();
    }
}
