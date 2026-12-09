package ec.edu.uce.trade.identity.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SyncUserServiceTest {

    @Mock
    private UserRepositoryPort userRepositoryPort;

    private SyncUserService syncUserService;

    @BeforeEach
    void setUp() {
        syncUserService = new SyncUserService(userRepositoryPort);
    }

    @Test
    void syncUserCreatesNewUserWhenNotPresent() {
        UUID generatedId = UUID.fromString("33333333-3333-3333-3333-333333333333");
        Instant now = Instant.parse("2026-12-08T12:00:00Z");
        SyncUserCommand command = new SyncUserCommand(
                "kc-sub-1",
                "Ana Morales",
                "AMORALES@UCE.EDU.EC",
                "FICA",
                UserRole.UCE_STUDENT
        );

        when(userRepositoryPort.findByKeycloakId("kc-sub-1")).thenReturn(Optional.empty());
        when(userRepositoryPort.findByEmail("amorales@uce.edu.ec")).thenReturn(Optional.empty());
        when(userRepositoryPort.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            return new User(
                    generatedId,
                    u.keycloakId(),
                    u.fullName(),
                    u.email(),
                    u.faculty(),
                    u.accountType(),
                    u.role(),
                    now
            );
        });

        UserProfileResult result = syncUserService.syncUser(command);

        assertThat(result.id()).isEqualTo(generatedId);
        assertThat(result.keycloakId()).isEqualTo("kc-sub-1");
        assertThat(result.email()).isEqualTo("amorales@uce.edu.ec");
        assertThat(result.accountType()).isEqualTo(AccountType.STUDENT);
        assertThat(result.role()).isEqualTo(UserRole.UCE_STUDENT);
        verify(userRepositoryPort).save(any(User.class));
    }

    @Test
    void syncUserIsIdempotentForExistingUser() {
        UUID existingId = UUID.fromString("44444444-4444-4444-4444-444444444444");
        Instant createdAt = Instant.parse("2026-12-01T10:00:00Z");
        User existing = new User(
                existingId,
                "kc-sub-2",
                "Luis Vera",
                "lvera@gmail.com",
                null,
                AccountType.CLIENT,
                UserRole.UCE_CLIENT,
                createdAt
        );
        SyncUserCommand command = new SyncUserCommand(
                "kc-sub-2",
                "Luis Vera",
                "lvera@gmail.com",
                null,
                UserRole.UCE_CLIENT
        );

        when(userRepositoryPort.findByKeycloakId("kc-sub-2")).thenReturn(Optional.of(existing));

        UserProfileResult result = syncUserService.syncUser(command);

        assertThat(result.id()).isEqualTo(existingId);
        assertThat(result.email()).isEqualTo("lvera@gmail.com");
        assertThat(result.role()).isEqualTo(UserRole.UCE_CLIENT);
        verify(userRepositoryPort, never()).save(any(User.class));
    }

    @Test
    void syncUserRecoversIdempotentlyOnConcurrentDuplicate() {
        UUID winnerId = UUID.fromString("55555555-5555-5555-5555-555555555555");
        Instant createdAt = Instant.parse("2026-12-08T12:05:00Z");
        SyncUserCommand command = new SyncUserCommand(
                "kc-sub-race",
                "Carla Ruiz",
                "cruiz@uce.edu.ec",
                "FCE",
                UserRole.UCE_STUDENT
        );
        User concurrentUser = new User(
                winnerId,
                "kc-sub-race",
                "Carla Ruiz",
                "cruiz@uce.edu.ec",
                "FCE",
                AccountType.STUDENT,
                UserRole.UCE_STUDENT,
                createdAt
        );

        when(userRepositoryPort.findByKeycloakId("kc-sub-race"))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(concurrentUser));
        when(userRepositoryPort.findByEmail("cruiz@uce.edu.ec")).thenReturn(Optional.empty());
        when(userRepositoryPort.save(any(User.class)))
                .thenThrow(new DuplicateEmailException("Email already exists"));

        UserProfileResult result = syncUserService.syncUser(command);

        assertThat(result.id()).isEqualTo(winnerId);
        assertThat(result.keycloakId()).isEqualTo("kc-sub-race");
        assertThat(result.email()).isEqualTo("cruiz@uce.edu.ec");
    }
}