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
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$");

    public User {
        fullName = requireNonBlank(fullName, "Full name must not be blank");
        email = normalizeEmail(email);
        if (email == null || email.isBlank()) {
            throw new IdentityValidationException("Email must not be blank");
        }
        if (accountType == null) {
            throw new IdentityValidationException("Account type must not be null");
        }
        if (role == null) {
            throw new IdentityValidationException("User role must not be null");
        }
        faculty = normalizeOptionalFaculty(faculty);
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

    public static User createClient(
            String fullName,
            String email,
            String password
    ) {
        return createClient(AccountType.CLIENT, fullName, email, password, null);
    }

    public static User createClient(
            String fullName,
            String email,
            String password,
            String faculty
    ) {
        return createClient(AccountType.CLIENT, fullName, email, password, faculty);
    }

    public static User createClient(
            AccountType accountType,
            String fullName,
            String email,
            String password,
            String faculty
    ) {
        if (accountType != AccountType.CLIENT) {
            throw new IdentityValidationException("Client registration requires accountType CLIENT");
        }
        String normalizedFullName = requireNonBlank(fullName, "Full name must not be blank");
        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail == null || !EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new IdentityValidationException("Email must be a valid email address");
        }
        if (normalizedEmail.endsWith(UCE_EMAIL_DOMAIN)) {
            throw new IdentityValidationException(
                    "Client registration cannot use a " + UCE_EMAIL_DOMAIN + " email address"
            );
        }
        if (password == null || password.isBlank() || password.length() < MIN_PASSWORD_LENGTH) {
            throw new IdentityValidationException(
                    "Password must be at least " + MIN_PASSWORD_LENGTH + " characters long"
            );
        }
        String normalizedFaculty = normalizeOptionalFaculty(faculty);

        return new User(
                null,
                null,
                normalizedFullName,
                normalizedEmail,
                normalizedFaculty,
                AccountType.CLIENT,
                UserRole.UCE_CLIENT,
                null
        );
    }

    public static User syncNew(
            String keycloakId,
            String fullName,
            String email,
            String faculty,
            UserRole role
    ) {
        String normalizedKeycloakId = requireNonBlank(keycloakId, "Keycloak user ID must not be blank");
        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail == null || !EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new IdentityValidationException("Email must be a valid email address");
        }
        UserRole resolvedRole = role != null ? role : defaultRoleForEmail(normalizedEmail);
        AccountType resolvedAccountType = accountTypeForRole(resolvedRole);
        String resolvedFullName = (fullName == null || fullName.isBlank()) ? normalizedEmail : fullName.trim();

        return new User(
                null,
                normalizedKeycloakId,
                resolvedFullName,
                normalizedEmail,
                normalizeOptionalFaculty(faculty),
                resolvedAccountType,
                resolvedRole,
                null
        );
    }

    public User syncUpdate(
            String keycloakId,
            String fullName,
            String email,
            String faculty,
            UserRole role
    ) {
        String normalizedKeycloakId = requireNonBlank(keycloakId, "Keycloak user ID must not be blank");
        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail == null || !EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            normalizedEmail = this.email;
        }
        UserRole resolvedRole = role != null ? role : this.role;
        AccountType resolvedAccountType = role != null ? accountTypeForRole(resolvedRole) : this.accountType;
        String resolvedFullName = (fullName == null || fullName.isBlank()) ? this.fullName : fullName.trim();
        String resolvedFaculty = normalizeOptionalFaculty(faculty);
        if (resolvedFaculty == null) {
            resolvedFaculty = this.faculty;
        }

        return new User(
                this.id,
                normalizedKeycloakId,
                resolvedFullName,
                normalizedEmail,
                resolvedFaculty,
                resolvedAccountType,
                resolvedRole,
                this.createdAt
        );
    }

    public static UserRole defaultRoleForEmail(String email) {
        String normalized = normalizeEmail(email);
        if (normalized != null && normalized.endsWith(UCE_EMAIL_DOMAIN)) {
            return UserRole.UCE_STUDENT;
        }
        return UserRole.UCE_CLIENT;
    }

    public static AccountType accountTypeForRole(UserRole role) {
        if (role == null) {
            throw new IdentityValidationException("User role must not be null");
        }
        return switch (role) {
            case UCE_STUDENT -> AccountType.STUDENT;
            case UCE_CLIENT -> AccountType.CLIENT;
            case UCE_ADMIN -> AccountType.ADMIN;
        };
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

    private static String normalizeOptionalFaculty(String faculty) {
        if (faculty == null || faculty.isBlank()) {
            return null;
        }
        return faculty.trim();
    }
}
