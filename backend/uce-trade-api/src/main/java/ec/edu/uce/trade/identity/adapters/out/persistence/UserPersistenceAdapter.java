package ec.edu.uce.trade.identity.adapters.out.persistence;

import ec.edu.uce.trade.identity.application.UserRepositoryPort;
import ec.edu.uce.trade.identity.domain.DuplicateEmailException;
import ec.edu.uce.trade.identity.domain.User;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class UserPersistenceAdapter implements UserRepositoryPort {

    private final SpringDataUserRepository springDataUserRepository;

    public UserPersistenceAdapter(SpringDataUserRepository springDataUserRepository) {
        this.springDataUserRepository = springDataUserRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        String normalizedEmail = User.normalizeEmail(email);
        if (normalizedEmail == null || normalizedEmail.isBlank()) {
            return false;
        }
        return springDataUserRepository.existsByEmailIgnoreCase(normalizedEmail);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<User> findByKeycloakId(String keycloakId) {
        if (keycloakId == null || keycloakId.isBlank()) {
            return Optional.empty();
        }
        return springDataUserRepository.findByKeycloakId(keycloakId.trim())
                .map(UserJpaEntity::toDomain);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        String normalizedEmail = User.normalizeEmail(email);
        if (normalizedEmail == null || normalizedEmail.isBlank()) {
            return Optional.empty();
        }
        return springDataUserRepository.findByEmailIgnoreCase(normalizedEmail)
                .map(UserJpaEntity::toDomain);
    }

    @Override
    @Transactional
    public User save(User user) {
        try {
            UserJpaEntity saved = springDataUserRepository.saveAndFlush(toEntity(user));
            return saved.toDomain();
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateEmailException("Email is already registered: " + user.email(), ex);
        }
    }

    /**
     * New users become a new entity. Existing users are loaded and updated in place so that
     * a Keycloak sync does not wipe the profile fields (bio, phone, avatar) or the audit
     * columns, which the {@link User} record does not carry.
     */
    private UserJpaEntity toEntity(User user) {
        if (user.id() == null) {
            return UserJpaEntity.fromDomain(user);
        }
        return springDataUserRepository.findById(user.id())
                .map(existing -> {
                    existing.applyIdentity(user);
                    return existing;
                })
                .orElseGet(() -> UserJpaEntity.fromDomain(user));
    }
}
