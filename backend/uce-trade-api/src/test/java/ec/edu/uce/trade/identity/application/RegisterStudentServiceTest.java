package ec.edu.uce.trade.identity.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class RegisterStudentServiceTest {

    @Mock
    private UserRepositoryPort userRepositoryPort;

    @Mock
    private IdentityProviderPort identityProviderPort;

    private RegisterStudentService service;

    @BeforeEach
    void setUp() {
        service = new RegisterStudentService(userRepositoryPort, identityProviderPort);
    }

    @Test
    void registerStudentCreatesKeycloakUserAndPersistsProfile() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "María José Paredes",
                "MJParedes@UCE.EDU.EC",
                "Str0ngPass!",
                "Ingeniería"
        );
        UUID userId = UUID.randomUUID();
        Instant createdAt = Instant.parse("2026-12-01T12:00:00Z");

        when(userRepositoryPort.existsByEmail("mjparedes@uce.edu.ec")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María José Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        )).thenReturn("kc-123");
        when(userRepositoryPort.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            return new User(
                    userId,
                    u.keycloakId(),
                    u.fullName(),
                    u.email(),
                    u.faculty(),
                    u.accountType(),
                    u.role(),
                    createdAt
            );
        });

        RegisteredUserResult result = service.registerStudent(command);

        assertThat(result.id()).isEqualTo(userId);
        assertThat(result.keycloakId()).isEqualTo("kc-123");
        assertThat(result.email()).isEqualTo("mjparedes@uce.edu.ec");
        assertThat(result.accountType()).isEqualTo(AccountType.STUDENT);
        assertThat(result.role()).isEqualTo(UserRole.UCE_STUDENT);
        assertThat(result.createdAt()).isEqualTo(createdAt);
        verify(identityProviderPort, never()).deleteUser(any());
    }

    @Test
    void registerStudentRejectsNonUceEmailBeforeCallingExternalPorts() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "María José Paredes",
                "mjparedes@gmail.com",
                "Str0ngPass!",
                "Ingeniería"
        );

        assertThatThrownBy(() -> service.registerStudent(command))
                .isInstanceOf(IdentityValidationException.class);

        verify(userRepositoryPort, never()).existsByEmail(any());
        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerStudentThrowsDuplicateEmailWhenEmailExists() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "María José Paredes",
                "mjparedes@uce.edu.ec",
                "Str0ngPass!",
                "Ingeniería"
        );

        when(userRepositoryPort.existsByEmail("mjparedes@uce.edu.ec")).thenReturn(true);

        assertThatThrownBy(() -> service.registerStudent(command))
                .isInstanceOf(DuplicateEmailException.class);

        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
        verify(userRepositoryPort, never()).save(any());
    }

    @Test
    void registerStudentRollsBackKeycloakUserWhenDatabaseSaveFails() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "María José Paredes",
                "mjparedes@uce.edu.ec",
                "Str0ngPass!",
                "Ingeniería"
        );

        when(userRepositoryPort.existsByEmail("mjparedes@uce.edu.ec")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                "mjparedes@uce.edu.ec",
                "María José Paredes",
                "Str0ngPass!",
                UserRole.UCE_STUDENT
        )).thenReturn("kc-rollback-1");
        doThrow(new RuntimeException("DB unavailable"))
                .when(userRepositoryPort).save(any(User.class));

        assertThatThrownBy(() -> service.registerStudent(command))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("DB unavailable");

        verify(identityProviderPort).deleteUser("kc-rollback-1");
    }
}
