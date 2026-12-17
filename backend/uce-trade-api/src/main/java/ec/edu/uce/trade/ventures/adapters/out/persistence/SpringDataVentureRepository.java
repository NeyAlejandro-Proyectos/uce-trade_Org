package ec.edu.uce.trade.ventures.adapters.out.persistence;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataVentureRepository extends JpaRepository<VentureJpaEntity, UUID> {

    List<VentureJpaEntity> findByStudentIdOrderByCreatedAtDesc(UUID studentId);
}
