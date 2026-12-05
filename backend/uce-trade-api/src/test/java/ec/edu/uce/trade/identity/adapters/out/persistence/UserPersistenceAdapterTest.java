package ec.edu.uce.trade.identity.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

@ExtendWith(MockitoExtension.class)
class UserPersistenceAdapterTest {

    @Mock
    private SpringDataUserRepository springDataUserRepository;

    @InjectMocks
    private UserPersistenceAdapter adapter;

    @Test
    void saveMapsDataIntegrityViolationExceptionToDuplicateEmailException() {
        User user = User.createStudent(
                "María Paredes",
                "mjparedes@uce.edu.ec",
                "Str0ngPass!",
                "Ingeniería"
        ).withKeycloakId("kc-1");

        when(springDataUserRepository.saveAndFlush(any(UserJpaEntity.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate key value violates unique constraint"));

        assertThatThrownBy(() -> adapter.save(user))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessageContaining("mjparedes@uce.edu.ec");
    }

    @Test
    void saveOfExistingUserKeepsProfileFieldsSetFromTheProfileScreen() {
        UUID userId = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
        User stored = new User(
                userId,
                "kc-1",
                "María Paredes",
                "mjparedes@uce.edu.ec",
                "Ingeniería",
                AccountType.STUDENT,
                UserRole.UCE_STUDENT,
                Instant.parse("2026-12-01T15:00:00Z")
        );
        UserJpaEntity entity = UserJpaEntity.fromDomain(stored);
        entity.applyProfile(entity.toProfile().withDetails(
                "María Paredes", "Ingeniería", "My bio", "+593991234567", null));

        when(springDataUserRepository.findById(userId)).thenReturn(Optional.of(entity));
        when(springDataUserRepository.saveAndFlush(any(UserJpaEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        User syncedFromKeycloak = new User(
                userId,
                "kc-1",
                "María José Paredes",
                "mjparedes@uce.edu.ec",
                "Ingeniería",
                AccountType.STUDENT,
                UserRole.UCE_STUDENT,
                Instant.parse("2026-12-01T15:00:00Z")
        );
        adapter.save(syncedFromKeycloak);

        assertThat(entity.toProfile().fullName()).isEqualTo("María José Paredes");
        assertThat(entity.toProfile().bio()).isEqualTo("My bio");
        assertThat(entity.toProfile().phone()).isEqualTo("+593991234567");
    }
}
