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
class RegisterClientServiceTest {

    @Mock
    private UserRepositoryPort userRepositoryPort;

    @Mock
    private IdentityProviderPort identityProviderPort;

    private RegisterClientService service;

    @BeforeEach
    void setUp() {
        service = new RegisterClientService(userRepositoryPort, identityProviderPort);
    }

    @Test
    void registerClientCreatesKeycloakUserAndPersistsProfile() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "Carlos Mendoza",
                "  Carlos.Mendoza@GMAIL.COM  ",
                "Str0ngPass!",
                null,
                AccountType.CLIENT
        );
        UUID userId = UUID.randomUUID();
        Instant createdAt = Instant.parse("2026-12-01T12:00:00Z");

        when(userRepositoryPort.existsByEmail("carlos.mendoza@gmail.com")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                "carlos.mendoza@gmail.com",
                "Carlos Mendoza",
                "Str0ngPass!",
                UserRole.UCE_CLIENT
        )).thenReturn("kc-client-123");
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

        RegisteredUserResult result = service.registerClient(command);

        assertThat(result.id()).isEqualTo(userId);
        assertThat(result.keycloakId()).isEqualTo("kc-client-123");
        assertThat(result.email()).isEqualTo("carlos.mendoza@gmail.com");
        assertThat(result.faculty()).isNull();
        assertThat(result.accountType()).isEqualTo(AccountType.CLIENT);
        assertThat(result.role()).isEqualTo(UserRole.UCE_CLIENT);
        assertThat(result.createdAt()).isEqualTo(createdAt);
        verify(identityProviderPort, never()).deleteUser(any());
    }

    @Test
    void registerClientRejectsUceEmailBeforeCallingExternalPorts() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "Carlos Mendoza",
                "cmendoza@uce.edu.ec",
                "Str0ngPass!",
                null,
                AccountType.CLIENT
        );

        assertThatThrownBy(() -> service.registerClient(command))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessageContaining("@uce.edu.ec");

        verify(userRepositoryPort, never()).existsByEmail(any());
        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerClientRejectsNullCommand() {
        assertThatThrownBy(() -> service.registerClient(null))
                .isInstanceOf(IdentityValidationException.class);

        verify(userRepositoryPort, never()).existsByEmail(any());
        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
    }

    @Test
    void registerClientThrowsDuplicateEmailWhenEmailExists() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "Carlos Mendoza",
                "carlos.mendoza@gmail.com",
                "Str0ngPass!",
                null,
                AccountType.CLIENT
        );

        when(userRepositoryPort.existsByEmail("carlos.mendoza@gmail.com")).thenReturn(true);

        assertThatThrownBy(() -> service.registerClient(command))
                .isInstanceOf(DuplicateEmailException.class);

        verify(identityProviderPort, never()).createUserWithRole(any(), any(), any(), any());
        verify(userRepositoryPort, never()).save(any());
    }

    @Test
    void registerClientRollsBackKeycloakUserWhenDatabaseSaveFails() {
        RegisterStudentCommand command = new RegisterStudentCommand(
                "Carlos Mendoza",
                "carlos.mendoza@gmail.com",
                "Str0ngPass!",
                null,
                AccountType.CLIENT
        );

        when(userRepositoryPort.existsByEmail("carlos.mendoza@gmail.com")).thenReturn(false);
        when(identityProviderPort.createUserWithRole(
                "carlos.mendoza@gmail.com",
                "Carlos Mendoza",
                "Str0ngPass!",
                UserRole.UCE_CLIENT
        )).thenReturn("kc-client-rollback-1");
        doThrow(new RuntimeException("DB unavailable"))
                .when(userRepositoryPort).save(any(User.class));

        assertThatThrownBy(() -> service.registerClient(command))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("DB unavailable");

        verify(identityProviderPort).deleteUser("kc-client-rollback-1");
    }
}
