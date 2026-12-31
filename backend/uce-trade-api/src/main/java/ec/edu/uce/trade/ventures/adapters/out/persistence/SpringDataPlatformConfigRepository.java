package ec.edu.uce.trade.ventures.adapters.out.persistence;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataPlatformConfigRepository extends JpaRepository<PlatformConfigJpaEntity, UUID> {

    Optional<PlatformConfigJpaEntity> findByConfigKey(String configKey);
}