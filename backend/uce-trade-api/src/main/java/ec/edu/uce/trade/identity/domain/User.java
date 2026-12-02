package ec.edu.uce.trade.identity.domain;

import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

public record User(
        UUID id,
        String keycloakId,
        String fullName,
        String email,
        String faculty,
        AccountType accountType,
        UserRole role,
        Instant createdAt
) {

    public static final String UCE_EMAIL_DOMAIN = "@uce.edu.ec";
    public static final int MIN_PASSWORD_LENGTH = 8;

    private static final Pattern UCE_EMAIL_PATTERN =
            Pattern.compile("^[a-z0-9._%+-]+@uce\\.edu\\.ec$");

    public User {
        fullName = requireNonBlank(fullName, "Full name must not be blank");
        email = normalizeEmail(email);
        if (email == null || email.isBlank()) {
            throw new IdentityValidationException("Email must not be blank");
        }
        faculty = requireNonBlank(faculty, "Faculty must not be blank");
        if (accountType == null) {
            throw new IdentityValidationException("Account type must not be null");
        }
        if (role == null) {
            throw new IdentityValidationException("User role must not be null");
        }
    }

    public static String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    public static User createStudent(
            String fullName,
            String email,
            String password,
            String faculty
    ) {
        return createStudent(AccountType.STUDENT, fullName, email, password, faculty);
    }

    public static User createStudent(
            AccountType accountType,
            String fullName,
            String email,
            String password,
            String faculty
    ) {
        if (accountType != AccountType.STUDENT) {
            throw new IdentityValidationException("Student registration requires accountType STUDENT");
        }
        String normalizedFullName = requireNonBlank(fullName, "Full name must not be blank");
        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail == null || !UCE_EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new IdentityValidationException("Email must be a valid " + UCE_EMAIL_DOMAIN + " address");
        }
        if (password == null || password.isBlank() || password.length() < MIN_PASSWORD_LENGTH) {
            throw new IdentityValidationException(
                    "Password must be at least " + MIN_PASSWORD_LENGTH + " characters long"
            );
        }
        String normalizedFaculty = requireNonBlank(faculty, "Faculty must not be blank");

        return new User(
                null,
                null,
                normalizedFullName,
                normalizedEmail,
                normalizedFaculty,
                AccountType.STUDENT,
                UserRole.UCE_STUDENT,
                null
        );
    }

    public User withKeycloakId(String keycloakId) {
        return new User(
                this.id,
                keycloakId,
                this.fullName,
                this.email,
                this.faculty,
                this.accountType,
                this.role,
                this.createdAt
        );
    }

    private static String requireNonBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new IdentityValidationException(message);
        }
        return value.trim();
    }
}
