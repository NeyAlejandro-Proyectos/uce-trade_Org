package ec.edu.uce.trade.identity.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class UserProfileTest {

    private static UserProfile studentProfile() {
        return new UserProfile(
                UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab"),
                "kc-student-1",
                "jmancero@uce.edu.ec",
                UserRole.UCE_STUDENT,
                AccountType.STUDENT,
                "Juan Mancero",
                "Ingeniería",
                null,
                null,
                null,
                Instant.parse("2026-12-01T15:00:00Z"),
                null
        );
    }

    private static UserProfile clientProfile() {
        return new UserProfile(
                UUID.fromString("11111111-2222-3333-4444-555555555555"),
                "kc-client-1",
                "ana@gmail.com",
                UserRole.UCE_CLIENT,
                AccountType.CLIENT,
                "Ana López",
                null,
                null,
                null,
                null,
                Instant.parse("2026-12-01T15:00:00Z"),
                null
        );
    }

    @Test
    void withDetailsUpdatesEditableFieldsAndTrimsValues() {
        UserProfile updated = studentProfile().withDetails(
                "  Juan P. Mancero ",
                " Facultad de Ingenieria y Ciencias Aplicadas ",
                " Student entrepreneur. ",
                " 0991234567 ",
                " https://cdn.ucetrade.edu.ec/avatars/juan.png "
        );

        assertThat(updated.fullName()).isEqualTo("Juan P. Mancero");
        assertThat(updated.faculty()).isEqualTo("Facultad de Ingenieria y Ciencias Aplicadas");
        assertThat(updated.bio()).isEqualTo("Student entrepreneur.");
        assertThat(updated.phone()).isEqualTo("0991234567");
        assertThat(updated.avatarUrl()).isEqualTo("https://cdn.ucetrade.edu.ec/avatars/juan.png");
    }

    @Test
    void withDetailsNeverChangesEmailRoleOrAccountType() {
        UserProfile original = studentProfile();
        UserProfile updated = original.withDetails("New Name", "Ingeniería", null, null, null);

        assertThat(updated.id()).isEqualTo(original.id());
        assertThat(updated.email()).isEqualTo(original.email());
        assertThat(updated.role()).isEqualTo(UserRole.UCE_STUDENT);
        assertThat(updated.accountType()).isEqualTo(AccountType.STUDENT);
    }

    @Test
    void blankOptionalFieldsBecomeNull() {
        UserProfile updated = clientProfile().withDetails("Ana López", "  ", "", " ", null);

        assertThat(updated.faculty()).isNull();
        assertThat(updated.bio()).isNull();
        assertThat(updated.phone()).isNull();
        assertThat(updated.avatarUrl()).isNull();
    }

    @Test
    void rejectsBlankFullName() {
        assertThatThrownBy(() -> studentProfile().withDetails("  ", "Ingeniería", null, null, null))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("Full name");
    }

    @Test
    void studentMustKeepFaculty() {
        assertThatThrownBy(() -> studentProfile().withDetails("Juan Mancero", " ", null, null, null))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("Faculty");
    }

    @Test
    void clientCanHaveNoFaculty() {
        UserProfile updated = clientProfile().withDetails("Ana López", null, null, null, null);

        assertThat(updated.faculty()).isNull();
    }

    @Test
    void rejectsInvalidPhone() {
        assertThatThrownBy(() -> studentProfile().withDetails("Juan Mancero", "Ingeniería", null, "099-abc", null))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("Phone");
    }

    @Test
    void phoneMustBeAnEcuadorianMobileNumber() {
        for (String invalid : new String[] {"+593991234567", "022345678", "0891234567", "099123456", "09912345678"}) {
            assertThatThrownBy(() -> studentProfile().withDetails("Juan Mancero", "Ingeniería", null, invalid, null))
                    .as("phone %s", invalid)
                    .isInstanceOf(IdentityValidationException.class)
                    .hasMessageContaining("start with 09");
        }
    }

    @Test
    void rejectsNonHttpsAvatarUrl() {
        assertThatThrownBy(() -> studentProfile().withDetails(
                "Juan Mancero", "Ingeniería", null, null, "http://example.com/a.png"))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("Avatar URL");
    }

    @Test
    void rejectsBioLongerThan500Characters() {
        String longBio = "a".repeat(UserProfile.MAX_BIO_LENGTH + 1);

        assertThatThrownBy(() -> studentProfile().withDetails("Juan Mancero", "Ingeniería", longBio, null, null))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("Bio");
    }
}
