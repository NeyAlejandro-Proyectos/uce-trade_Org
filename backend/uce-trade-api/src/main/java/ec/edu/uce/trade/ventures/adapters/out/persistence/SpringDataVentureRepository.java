package ec.edu.uce.trade.ventures.adapters.out.persistence;
import ec.edu.uce.trade.ventures.domain.VentureStatus;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataVentureRepository extends JpaRepository<VentureJpaEntity, UUID> {

    List<VentureJpaEntity> findByStudentIdOrderByCreatedAtDesc(UUID studentId);
        List<VentureJpaEntity> findByStatusOrderByCreatedAtAsc(VentureStatus status);
}
