package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.User;
import org.springframework.stereotype.Service;

@Service
public class RegisterStudentService implements RegisterStudentUseCase {

    private final UserRepositoryPort userRepositoryPort;
    private final IdentityProviderPort identityProviderPort;

    public RegisterStudentService(
            UserRepositoryPort userRepositoryPort,
            IdentityProviderPort identityProviderPort
    ) {
        this.userRepositoryPort = userRepositoryPort;
        this.identityProviderPort = identityProviderPort;
    }

    @Override
    public RegisteredUserResult registerStudent(RegisterStudentCommand command) {
        if (command == null) {
            throw new IdentityValidationException("Registration command must not be null");
        }

        User candidate = User.createStudent(
                command.accountType(),
                command.fullName(),
                command.email(),
                command.password(),
                command.faculty()
        );

        if (userRepositoryPort.existsByEmail(candidate.email())) {
            throw new DuplicateEmailException("Email is already registered: " + candidate.email());
        }

        String keycloakUserId = identityProviderPort.createUserWithRole(
                candidate.email(),
                candidate.fullName(),
                command.password(),
                candidate.role()
        );

        try {
            User savedUser = userRepositoryPort.save(candidate.withKeycloakId(keycloakUserId));
            return RegisteredUserResult.from(savedUser);
        } catch (RuntimeException ex) {
            try {
                identityProviderPort.deleteUser(keycloakUserId);
            } catch (RuntimeException rollbackEx) {
                ex.addSuppressed(rollbackEx);
            }
            throw ex;
        }
    }
}
