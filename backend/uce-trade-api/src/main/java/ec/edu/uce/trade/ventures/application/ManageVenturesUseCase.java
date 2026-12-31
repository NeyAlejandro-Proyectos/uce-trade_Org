package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.Venture;
import java.util.List;
import java.util.UUID;

/**
 * Student venture management (US-05). Every method receives the Keycloak subject of the
 * caller; the service resolves the student and checks that they own the venture.
 */
public interface ManageVenturesUseCase {

    Venture createVenture(String keycloakId, VentureCommand command);

    Venture updateVenture(String keycloakId, UUID ventureId, VentureCommand command);

    void deleteVenture(String keycloakId, UUID ventureId);

    List<Venture> listMyVentures(String keycloakId);
}
