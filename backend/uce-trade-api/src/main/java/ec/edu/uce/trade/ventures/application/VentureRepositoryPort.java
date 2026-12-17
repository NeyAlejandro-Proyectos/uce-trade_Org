package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.Venture;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VentureRepositoryPort {

    Venture save(Venture venture);

    /** Returns the venture unless it does not exist or was soft-deleted. */
    Optional<Venture> findById(UUID id);

    /** Active ventures of a student, newest first. */
    List<Venture> findByStudentId(UUID studentId);

    /** Marks the venture as deleted; the row stays in the table. */
    void softDelete(UUID id);
}
