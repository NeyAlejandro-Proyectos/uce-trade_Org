package ec.edu.uce.trade.identity.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class UserProfilePersistenceAdapterTest {

    private static final UUID USER_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");

    @Mock
    private SpringDataUserRepository springDataUserRepository;

    @InjectMocks
    private UserProfilePersistenceAdapter adapter;

    private static UserJpaEntity storedEntity() {
        return UserJpaEntity.fromDomain(new User(
                USER_ID,
                "kc-student-1",
                "Juan Mancero",
                "jmancero@uce.edu.ec",
                "Ingeniería",
                AccountType.STUDENT,
                UserRole.UCE_STUDENT,
                Instant.parse("2026-12-01T15:00:00Z")
        ));
    }

    @Test
    void updateProfileAppliesEditableFieldsToTheStoredUser() {
        UserJpaEntity entity = storedEntity();
        when(springDataUserRepository.findById(USER_ID)).thenReturn(Optional.of(entity));
        when(springDataUserRepository.saveAndFlush(any(UserJpaEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfile changed = entity.toProfile().withDetails(
                "Juan Mancero",
                "Ingeniería",
                "New bio",
                "+593991234567",
                "https://cdn.ucetrade.edu.ec/avatars/juan.png"
        );

        UserProfile saved = adapter.updateProfile(changed);

        assertThat(saved.bio()).isEqualTo("New bio");
        assertThat(saved.phone()).isEqualTo("+593991234567");
        assertThat(saved.email()).isEqualTo("jmancero@uce.edu.ec");
        assertThat(saved.createdAt()).isEqualTo(Instant.parse("2026-12-01T15:00:00Z"));
    }

    @Test
    void updateProfileFailsForSoftDeletedUser() {
        UserJpaEntity entity = storedEntity();
        entity.markDeleted("admin");
        when(springDataUserRepository.findById(USER_ID)).thenReturn(Optional.of(entity));

        assertThatThrownBy(() -> adapter.updateProfile(entity.toProfile()))
                .isInstanceOf(UserNotFoundException.class);
    }

    @Test
    void softDeletedUsersAreNotReturned() {
        UserJpaEntity entity = storedEntity();
        entity.markDeleted("admin");
        when(springDataUserRepository.findById(USER_ID)).thenReturn(Optional.of(entity));

        assertThat(adapter.findProfileById(USER_ID)).isEmpty();
    }
}
