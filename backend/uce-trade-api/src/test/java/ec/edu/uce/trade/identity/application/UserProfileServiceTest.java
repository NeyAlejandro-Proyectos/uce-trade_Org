package ec.edu.uce.trade.identity.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.lang.reflect.RecordComponent;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class UserProfileServiceTest {

    private static final UUID USER_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final String KEYCLOAK_ID = "kc-student-1";

    @Mock
    private UserProfileRepositoryPort userProfileRepositoryPort;

    @InjectMocks
    private UserProfileService service;

    private static UserProfile storedProfile() {
        return new UserProfile(
                USER_ID,
                KEYCLOAK_ID,
                "jmancero@uce.edu.ec",
                UserRole.UCE_STUDENT,
                AccountType.STUDENT,
                "Juan Mancero",
                "Ingeniería",
                "Old bio",
                "+593991234567",
                null,
                Instant.parse("2026-12-01T15:00:00Z"),
                Instant.parse("2026-12-02T15:00:00Z")
        );
    }

    @Test
    void getMyProfileReturnsPrivateFieldsOfTheCaller() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(storedProfile()));

        MyProfileResult result = service.getMyProfile(KEYCLOAK_ID);

        assertThat(result.id()).isEqualTo(USER_ID);
        assertThat(result.email()).isEqualTo("jmancero@uce.edu.ec");
        assertThat(result.phone()).isEqualTo("+593991234567");
        assertThat(result.updatedAt()).isEqualTo(Instant.parse("2026-12-02T15:00:00Z"));
    }

    @Test
    void getMyProfileThrowsNotFoundWhenUserIsNotSynced() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getMyProfile(KEYCLOAK_ID))
                .isInstanceOf(UserNotFoundException.class);
    }

    @Test
    void getMyProfileRejectsBlankSubject() {
        assertThatThrownBy(() -> service.getMyProfile(" "))
                .isInstanceOf(IdentityValidationException.class);
    }

    @Test
    void updateMyProfileSavesTheCallersOwnProfile() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(storedProfile()));
        when(userProfileRepositoryPort.updateProfile(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MyProfileResult result = service.updateMyProfile(KEYCLOAK_ID, new UpdateMyProfileCommand(
                "Juan Mancero",
                "Facultad de Ingenieria y Ciencias Aplicadas",
                "Student entrepreneur building web and mobile solutions.",
                "+593987654321",
                "https://cdn.ucetrade.edu.ec/avatars/juan.png"
        ));

        ArgumentCaptor<UserProfile> saved = ArgumentCaptor.forClass(UserProfile.class);
        verify(userProfileRepositoryPort).updateProfile(saved.capture());
        assertThat(saved.getValue().id()).isEqualTo(USER_ID);
        assertThat(saved.getValue().keycloakId()).isEqualTo(KEYCLOAK_ID);
        assertThat(result.bio()).isEqualTo("Student entrepreneur building web and mobile solutions.");
        assertThat(result.phone()).isEqualTo("+593987654321");
        assertThat(result.avatarUrl()).isEqualTo("https://cdn.ucetrade.edu.ec/avatars/juan.png");
    }

    @Test
    void updateMyProfileDoesNotSaveInvalidData() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(storedProfile()));

        assertThatThrownBy(() -> service.updateMyProfile(KEYCLOAK_ID,
                new UpdateMyProfileCommand("Juan Mancero", "Ingeniería", null, "not-a-phone", null)))
                .isInstanceOf(IdentityValidationException.class);

        verify(userProfileRepositoryPort, never()).updateProfile(any(UserProfile.class));
    }

    @Test
    void getPublicProfileHasNoEmailOrPhone() {
        when(userProfileRepositoryPort.findProfileById(USER_ID)).thenReturn(Optional.of(storedProfile()));

        PublicProfileResult result = service.getPublicProfile(USER_ID);

        assertThat(result.id()).isEqualTo(USER_ID);
        assertThat(result.fullName()).isEqualTo("Juan Mancero");
        assertThat(result.bio()).isEqualTo("Old bio");
        List<String> publicFields = Arrays.stream(PublicProfileResult.class.getRecordComponents())
                .map(RecordComponent::getName)
                .toList();
        assertThat(publicFields).doesNotContain("email", "phone", "keycloakId");
    }

    @Test
    void getPublicProfileThrowsNotFoundForUnknownUser() {
        UUID unknown = UUID.fromString("00000000-0000-0000-0000-000000000000");
        when(userProfileRepositoryPort.findProfileById(unknown)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getPublicProfile(unknown))
                .isInstanceOf(UserNotFoundException.class);
    }
}
