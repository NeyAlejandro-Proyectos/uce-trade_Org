package ec.edu.uce.trade.identity.adapters.out.persistence;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataUserRepository extends JpaRepository<UserJpaEntity, UUID> {

    boolean existsByEmailIgnoreCase(String email);

    Optional<UserJpaEntity> findByKeycloakId(String keycloakId);

    Optional<UserJpaEntity> findByEmailIgnoreCase(String email);
}
