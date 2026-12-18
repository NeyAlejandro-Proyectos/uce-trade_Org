package ec.edu.uce.trade.identity.adapters.out.persistence;

import ec.edu.uce.trade.identity.application.UserProfileRepositoryPort;
import ec.edu.uce.trade.identity.domain.UserNotFoundException;
import ec.edu.uce.trade.identity.domain.UserProfile;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class UserProfilePersistenceAdapter implements UserProfileRepositoryPort {

    private final SpringDataUserRepository springDataUserRepository;

    public UserProfilePersistenceAdapter(SpringDataUserRepository springDataUserRepository) {
        this.springDataUserRepository = springDataUserRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UserProfile> findProfileByKeycloakId(String keycloakId) {
        if (keycloakId == null || keycloakId.isBlank()) {
            return Optional.empty();
        }
        return springDataUserRepository.findByKeycloakId(keycloakId.trim())
                .filter(entity -> !entity.isDeleted())
                .map(UserJpaEntity::toProfile);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UserProfile> findProfileById(UUID id) {
        if (id == null) {
            return Optional.empty();
        }
        return springDataUserRepository.findById(id)
                .filter(entity -> !entity.isDeleted())
                .map(UserJpaEntity::toProfile);
    }

    @Override
    @Transactional
    public UserProfile updateProfile(UserProfile profile) {
        UserJpaEntity entity = springDataUserRepository.findById(profile.id())
                .filter(existing -> !existing.isDeleted())
                .orElseThrow(() -> new UserNotFoundException("User not found: " + profile.id()));
        entity.applyProfile(profile);
        return springDataUserRepository.saveAndFlush(entity).toProfile();
    }
}
