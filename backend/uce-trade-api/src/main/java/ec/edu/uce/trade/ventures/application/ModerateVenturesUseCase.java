package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import java.util.List;
import java.util.UUID;

/** Admin moderation of ventures (US-16, FR-06, FR-07). */
public interface ModerateVenturesUseCase {

    List<Venture> listPendingVentures();

    Venture reviewVenture(String adminKeycloakId, UUID ventureId, VentureStatus decision, String reason);
}