package ec.edu.uce.trade.ventures.application;

import java.util.Optional;
import java.util.UUID;

/**
 * Finds the internal user ID of the caller from the Keycloak subject of the JWT.
 */
public interface StudentDirectoryPort {

    Optional<UUID> findUserIdByKeycloakId(String keycloakId);
}
