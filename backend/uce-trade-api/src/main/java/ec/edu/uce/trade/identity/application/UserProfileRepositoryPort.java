package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.UserProfile;
import java.util.Optional;
import java.util.UUID;

/**
 * Output port for reading and updating user profiles (US-04).
 */
public interface UserProfileRepositoryPort {

    Optional<UserProfile> findProfileByKeycloakId(String keycloakId);

    Optional<UserProfile> findProfileById(UUID id);

    /**
     * Saves the editable fields of an existing profile and returns it with the new
     * {@code updatedAt}.
     */
    UserProfile updateProfile(UserProfile profile);
}
