package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.Venture;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import java.time.Instant;

public interface VentureRepositoryPort {

    Venture save(Venture venture);

    /** Returns the venture unless it does not exist or was soft-deleted. */
    Optional<Venture> findById(UUID id);

    /** Active ventures of a student, newest first. */
    List<Venture> findByStudentId(UUID studentId);

    /** Marks the venture as deleted; the row stays in the table. */
    void softDelete(UUID id);
        /** Active ventures in the given status, oldest first (admin review queue). */
    List<Venture> findByStatus(VentureStatus status);

    /**
     * Saves an admin decision and records who reviewed it and when (FR-30).
     * Throws {@code VentureAlreadyReviewedException} if the stored venture is no longer PENDING.
     */
    Venture saveModeration(Venture venture, String reviewedBy, Instant reviewedAt);
}
