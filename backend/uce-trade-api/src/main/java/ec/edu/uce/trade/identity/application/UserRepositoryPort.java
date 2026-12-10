package ec.edu.uce.trade.identity.application;

import ec.edu.uce.trade.identity.domain.User;
import java.util.Optional;

public interface UserRepositoryPort {

    boolean existsByEmail(String email);

    Optional<User> findByKeycloakId(String keycloakId);

    Optional<User> findByEmail(String email);

    User save(User user);
}
