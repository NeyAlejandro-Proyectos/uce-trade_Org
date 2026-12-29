package ec.edu.uce.trade.identity.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.AvatarImage;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AvatarServiceTest {

    private static final UUID USER_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final String KEYCLOAK_ID = "kc-student-1";
    private static final String OLD_URL = "https://cdn.ucetrade.edu.ec/avatars/old.jpg";
    private static final String NEW_URL = "https://cdn.ucetrade.edu.ec/avatars/new.jpg";
    private static final byte[] VALID_JPEG = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x01};

    @Mock
    private UserProfileRepositoryPort userProfileRepositoryPort;

    @Mock
    private AvatarStoragePort avatarStoragePort;

    @InjectMocks
    private AvatarService service;

    private static UserProfile storedProfile(String avatarUrl) {
        return new UserProfile(
                USER_ID,
                KEYCLOAK_ID,
                "jmancero@uce.edu.ec",
                UserRole.UCE_STUDENT,
                AccountType.STUDENT,
                "Juan Mancero",
                "Ingeniería",
                "Student bio",
                "0991234567",
                avatarUrl,
                Instant.parse("2026-12-01T15:00:00Z"),
                Instant.parse("2026-12-02T15:00:00Z")
        );
    }

    @Test
    void uploadAvatarValidatesStoresUpdatesProfileAndDeletesPrevious() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID))
                .thenReturn(Optional.of(storedProfile(OLD_URL)));
        when(avatarStoragePort.store(eq(USER_ID), any(byte[].class), eq("image/jpeg"), eq("jpg")))
                .thenReturn(NEW_URL);
        when(userProfileRepositoryPort.updateProfile(any(UserProfile.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        MyProfileResult result = service.uploadAvatar(KEYCLOAK_ID, VALID_JPEG);

        assertThat(result.avatarUrl()).isEqualTo(NEW_URL);
        verify(avatarStoragePort).delete(OLD_URL);
    }

    @Test
    void uploadAvatarRejectsInvalidTypeWithoutStoring() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID))
                .thenReturn(Optional.of(storedProfile(OLD_URL)));

        byte[] pdfBytes = new byte[] {'%', 'P', 'D', 'F', '-', '1', '.', '7'};

        assertThatThrownBy(() -> service.uploadAvatar(KEYCLOAK_ID, pdfBytes))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessage(AvatarImage.INVALID_TYPE_MESSAGE);

        verify(avatarStoragePort, never()).store(any(), any(), anyString(), anyString());
        verify(userProfileRepositoryPort, never()).updateProfile(any());
    }

    @Test
    void uploadAvatarRejectsOversizedFileWithoutStoring() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID))
                .thenReturn(Optional.of(storedProfile(OLD_URL)));

        byte[] oversized = new byte[AvatarImage.MAX_AVATAR_BYTES + 1];
        oversized[0] = (byte) 0xFF;
        oversized[1] = (byte) 0xD8;
        oversized[2] = (byte) 0xFF;

        assertThatThrownBy(() -> service.uploadAvatar(KEYCLOAK_ID, oversized))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessage(AvatarImage.TOO_LARGE_MESSAGE);

        verify(avatarStoragePort, never()).store(any(), any(), anyString(), anyString());
    }

    @Test
    void uploadAvatarCleansUpNewObjectWhenDatabaseUpdateFails() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID))
                .thenReturn(Optional.of(storedProfile(OLD_URL)));
        when(avatarStoragePort.store(eq(USER_ID), any(byte[].class), eq("image/jpeg"), eq("jpg")))
                .thenReturn(NEW_URL);
        when(userProfileRepositoryPort.updateProfile(any(UserProfile.class)))
                .thenThrow(new RuntimeException("db failure"));

        assertThatThrownBy(() -> service.uploadAvatar(KEYCLOAK_ID, VALID_JPEG))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("db failure");

        verify(avatarStoragePort).delete(NEW_URL);
        verify(avatarStoragePort, never()).delete(OLD_URL);
    }

    @Test
    void removeAvatarClearsUrlAndDeletesStoredObject() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID))
                .thenReturn(Optional.of(storedProfile(OLD_URL)));
        when(userProfileRepositoryPort.updateProfile(any(UserProfile.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        service.removeAvatar(KEYCLOAK_ID);

        ArgumentCaptor<UserProfile> captor = ArgumentCaptor.forClass(UserProfile.class);
        verify(userProfileRepositoryPort).updateProfile(captor.capture());
        assertThat(captor.getValue().avatarUrl()).isNull();
        verify(avatarStoragePort).delete(OLD_URL);
    }

    @Test
    void removeAvatarThrowsWhenUserNotFound() {
        when(userProfileRepositoryPort.findProfileByKeycloakId(KEYCLOAK_ID))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.removeAvatar(KEYCLOAK_ID))
                .isInstanceOf(UserNotFoundException.class);
    }
}
