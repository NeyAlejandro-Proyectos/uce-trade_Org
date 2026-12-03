package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.IdentityValidationException;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GetCurrentUserService implements GetCurrentUserUseCase {

    private final UserRepositoryPort userRepositoryPort;

    public GetCurrentUserService(UserRepositoryPort userRepositoryPort) {
        this.userRepositoryPort = userRepositoryPort;
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResult getCurrentUser(SyncUserCommand query) {
        if (query == null || query.keycloakId() == null || query.keycloakId().isBlank()) {
            throw new IdentityValidationException("Authenticated user subject must not be blank");
        }

        String keycloakId = query.keycloakId().trim();
        String normalizedEmail = User.normalizeEmail(query.email());

        Optional<User> persisted = userRepositoryPort.findByKeycloakId(keycloakId);
        if (persisted.isEmpty() && normalizedEmail != null && !normalizedEmail.isBlank()) {
            persisted = userRepositoryPort.findByEmail(normalizedEmail);
        }

        if (persisted.isPresent()) {
            User user = persisted.get();
            UserRole effectiveRole = query.role() != null ? query.role() : user.role();
            return new UserProfileResult(
                    user.id(),
                    user.keycloakId(),
                    user.fullName(),
                    user.email(),
                    user.faculty(),
                    user.accountType(),
                    effectiveRole,
                    user.createdAt()
            );
        }

        User transientUser = User.syncNew(
                keycloakId,
                query.fullName(),
                normalizedEmail,
                query.faculty(),
                query.role()
        );
        return UserProfileResult.from(transientUser);
    }
}
