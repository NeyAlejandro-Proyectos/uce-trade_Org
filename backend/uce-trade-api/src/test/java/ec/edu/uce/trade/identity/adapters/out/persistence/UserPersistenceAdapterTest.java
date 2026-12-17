package ec.edu.uce.trade.identity.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.User;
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
}
