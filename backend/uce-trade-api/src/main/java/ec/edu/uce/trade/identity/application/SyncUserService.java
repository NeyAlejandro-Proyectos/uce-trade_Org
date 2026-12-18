package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.User;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SyncUserService implements SyncUserUseCase {

    private final UserRepositoryPort userRepositoryPort;

    public SyncUserService(UserRepositoryPort userRepositoryPort) {
        this.userRepositoryPort = userRepositoryPort;
    }

    @Override
    @Transactional
    public UserProfileResult syncUser(SyncUserCommand command) {
        if (command == null) {
            throw new IdentityValidationException("Sync command must not be null");
        }
        if (command.keycloakId() == null || command.keycloakId().isBlank()) {
            throw new IdentityValidationException("Keycloak user ID (sub) must not be blank");
        }

        String keycloakId = command.keycloakId().trim();
        String normalizedEmail = User.normalizeEmail(command.email());

        Optional<User> existing = userRepositoryPort.findByKeycloakId(keycloakId);
        if (existing.isEmpty() && normalizedEmail != null && !normalizedEmail.isBlank()) {
            existing = userRepositoryPort.findByEmail(normalizedEmail);
        }

        if (existing.isPresent()) {
            User current = existing.get();
            User updated = current.syncUpdate(
                    keycloakId,
                    command.fullName(),
                    normalizedEmail,
                    command.faculty(),
                    command.role()
            );
            if (updated.equals(current)) {
                return UserProfileResult.from(current);
            }
            return UserProfileResult.from(userRepositoryPort.save(updated));
        }

        User candidate = User.syncNew(
                keycloakId,
                command.fullName(),
                normalizedEmail,
                command.faculty(),
                command.role()
        );
        try {
            return UserProfileResult.from(userRepositoryPort.save(candidate));
        } catch (DuplicateEmailException ex) {
            Optional<User> concurrentlyCreated = userRepositoryPort.findByKeycloakId(keycloakId);
            if (concurrentlyCreated.isEmpty() && normalizedEmail != null) {
                concurrentlyCreated = userRepositoryPort.findByEmail(normalizedEmail);
            }
            return concurrentlyCreated
                    .map(UserProfileResult::from)
                    .orElseThrow(() -> ex);
        }
    }
}
