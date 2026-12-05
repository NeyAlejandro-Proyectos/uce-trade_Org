package ec.edu.uce.trade.ventures.adapters.out.identity;

import ec.edu.uce.trade.identity.application.UserProfileRepositoryPort;
import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.ventures.application.StudentDirectoryPort;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Bridges the Ventures module to the Identity module: turns the Keycloak subject of the
 * caller into the internal {@code users.id} stored as {@code ventures.student_id}.
 */
@Component
public class IdentityStudentDirectoryAdapter implements StudentDirectoryPort {

    private final UserProfileRepositoryPort userProfileRepositoryPort;

    public IdentityStudentDirectoryAdapter(UserProfileRepositoryPort userProfileRepositoryPort) {
        this.userProfileRepositoryPort = userProfileRepositoryPort;
    }

    @Override
    public Optional<UUID> findUserIdByKeycloakId(String keycloakId) {
        return userProfileRepositoryPort.findProfileByKeycloakId(keycloakId).map(UserProfile::id);
    }
}
