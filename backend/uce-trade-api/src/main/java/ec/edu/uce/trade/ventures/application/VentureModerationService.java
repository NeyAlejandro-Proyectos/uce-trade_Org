package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VentureModerationService implements ModerateVenturesUseCase {

    private static final Logger LOG = LoggerFactory.getLogger(VentureModerationService.class);

    private final VentureRepositoryPort ventureRepositoryPort;

    public VentureModerationService(VentureRepositoryPort ventureRepositoryPort) {
        this.ventureRepositoryPort = ventureRepositoryPort;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Venture> listPendingVentures() {
        return ventureRepositoryPort.findByStatus(VentureStatus.PENDING);
    }

    @Override
    @Transactional
    public Venture reviewVenture(String adminKeycloakId, UUID ventureId, VentureStatus decision, String reason) {
        if (adminKeycloakId == null || adminKeycloakId.isBlank()) {
            throw new VentureAccessDeniedException("A valid admin token is required");
        }
        Venture current = ventureRepositoryPort.findById(ventureId)
                .orElseThrow(() -> new VentureNotFoundException("Venture not found: " + ventureId));
        Venture reviewed = current.review(decision, reason);
        String admin = adminKeycloakId.trim();
        Instant now = Instant.now();
        Venture saved = ventureRepositoryPort.saveModeration(reviewed, admin, now);
        LOG.info("Venture {} reviewed as {} by admin {} at {}", ventureId, saved.status(), admin, now);
        return saved;
    }
}