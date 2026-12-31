package ec.edu.uce.trade.ventures.adapters.out.persistence;

import ec.edu.uce.trade.shared.persistence.JpaAuditingConfig;
import ec.edu.uce.trade.ventures.application.VentureRepositoryPort;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import ec.edu.uce.trade.ventures.domain.VentureAlreadyReviewedException;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import java.time.Instant;

@Component
public class VenturePersistenceAdapter implements VentureRepositoryPort {

    private final SpringDataVentureRepository springDataVentureRepository;

    public VenturePersistenceAdapter(SpringDataVentureRepository springDataVentureRepository) {
        this.springDataVentureRepository = springDataVentureRepository;
    }

    @Override
    @Transactional
    public Venture save(Venture venture) {
        VentureJpaEntity entity;
        if (venture.id() == null) {
            entity = VentureJpaEntity.fromDomain(venture);
        } else {
            entity = springDataVentureRepository.findById(venture.id())
                    .orElseThrow(() -> new VentureNotFoundException("Venture not found: " + venture.id()));
            entity.apply(venture);
        }
        return springDataVentureRepository.saveAndFlush(entity).toDomain();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Venture> findById(UUID id) {
        if (id == null) {
            return Optional.empty();
        }
        return springDataVentureRepository.findById(id).map(VentureJpaEntity::toDomain);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Venture> findByStudentId(UUID studentId) {
        if (studentId == null) {
            return List.of();
        }
        return springDataVentureRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(VentureJpaEntity::toDomain)
                .toList();
    }

    @Override
    @Transactional
    public void softDelete(UUID id) {
        VentureJpaEntity entity = springDataVentureRepository.findById(id)
                .orElseThrow(() -> new VentureNotFoundException("Venture not found: " + id));
        entity.markDeleted(JpaAuditingConfig.currentAuditor());
        springDataVentureRepository.saveAndFlush(entity);
    }
        @Override
    @Transactional(readOnly = true)
    public List<Venture> findByStatus(VentureStatus status) {
        if (status == null) {
            return List.of();
        }
        return springDataVentureRepository.findByStatusOrderByCreatedAtAsc(status).stream()
                .map(VentureJpaEntity::toDomain)
                .toList();
    }

    @Override
    @Transactional
    public Venture saveModeration(Venture venture, String reviewedBy, Instant reviewedAt) {
        VentureJpaEntity entity = springDataVentureRepository.findById(venture.id())
                .orElseThrow(() -> new VentureNotFoundException("Venture not found: " + venture.id()));
        if (!entity.isPending()) {
            throw new VentureAlreadyReviewedException("Venture was already reviewed");
        }
        entity.apply(venture);
        entity.markReviewed(reviewedBy, reviewedAt);
        return springDataVentureRepository.saveAndFlush(entity).toDomain();
    }
}
