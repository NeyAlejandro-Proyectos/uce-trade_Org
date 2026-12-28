package ec.edu.uce.trade.identity.domain;

import java.time.Instant;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Full profile of a user (US-04, FR-01 to FR-04).
 *
 * <p>{@code phone} is private: it is only returned to the owner of the profile.
 */
public record UserProfile(
        UUID id,
        String keycloakId,
        String email,
        UserRole role,
        AccountType accountType,
        String fullName,
        String faculty,
        String bio,
        String phone,
        String avatarUrl,
        Instant createdAt,
        Instant updatedAt
) {

    public static final int MAX_FULL_NAME_LENGTH = 150;
    public static final int MAX_FACULTY_LENGTH = 150;
    public static final int MAX_BIO_LENGTH = 500;
    public static final int MAX_AVATAR_URL_LENGTH = 500;

    /** Ecuadorian mobile number: 10 digits starting with 09, for example 0991234567 (same rule as the front-end). */
    public static final String PHONE_REGEX = "^09[0-9]{8}$";

    private static final Pattern PHONE_PATTERN = Pattern.compile(PHONE_REGEX);

    /**
     * Returns a copy with the editable fields changed, after checking the business rules.
     * Email, role and account type cannot be changed from the profile.
     */
    public UserProfile withDetails(
            String newFullName,
            String newFaculty,
            String newBio,
            String newPhone,
            String newAvatarUrl
    ) {
        String fullNameValue = trimToNull(newFullName);
        if (fullNameValue == null) {
            throw new IdentityValidationException("Full name must not be blank");
        }
        requireMaxLength(fullNameValue, MAX_FULL_NAME_LENGTH, "Full name");

        String facultyValue = trimToNull(newFaculty);
        if (accountType == AccountType.STUDENT && facultyValue == null) {
            throw new IdentityValidationException("Faculty must not be blank for student accounts");
        }
        requireMaxLength(facultyValue, MAX_FACULTY_LENGTH, "Faculty");

        String bioValue = trimToNull(newBio);
        requireMaxLength(bioValue, MAX_BIO_LENGTH, "Bio");

        String phoneValue = trimToNull(newPhone);
        if (phoneValue != null && !PHONE_PATTERN.matcher(phoneValue).matches()) {
            throw new IdentityValidationException(
                    "Phone must have 10 digits and start with 09"
            );
        }

        String avatarValue = trimToNull(newAvatarUrl);
        if (avatarValue != null && !avatarValue.startsWith("https://")) {
            throw new IdentityValidationException("Avatar URL must start with https://");
        }
        requireMaxLength(avatarValue, MAX_AVATAR_URL_LENGTH, "Avatar URL");

        return new UserProfile(
                id,
                keycloakId,
                email,
                role,
                accountType,
                fullNameValue,
                facultyValue,
                bioValue,
                phoneValue,
                avatarValue,
                createdAt,
                updatedAt
        );
    }

    /**
     * Returns a copy with only {@code avatarUrl} replaced (or cleared when {@code null}).
     */
    public UserProfile withAvatarUrl(String newAvatarUrl) {
        String avatarValue = trimToNull(newAvatarUrl);
        if (avatarValue != null && !avatarValue.startsWith("https://")) {
            throw new IdentityValidationException("Avatar URL must start with https://");
        }
        requireMaxLength(avatarValue, MAX_AVATAR_URL_LENGTH, "Avatar URL");

        return new UserProfile(
                id,
                keycloakId,
                email,
                role,
                accountType,
                fullName,
                faculty,
                bio,
                phone,
                avatarValue,
                createdAt,
                updatedAt
        );
    }

    private static String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private static void requireMaxLength(String value, int maxLength, String fieldName) {
        if (value != null && value.length() > maxLength) {
            throw new IdentityValidationException(
                    fieldName + " must not exceed " + maxLength + " characters"
            );
        }
    }
}
