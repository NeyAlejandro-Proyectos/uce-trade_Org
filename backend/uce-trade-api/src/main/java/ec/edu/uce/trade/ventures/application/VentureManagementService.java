package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.StudentProfileNotFoundException;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
import ec.edu.uce.trade.ventures.domain.VentureDetails;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureValidationException;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VentureManagementService implements ManageVenturesUseCase, GetCurrentCommissionUseCase {

    private final VentureRepositoryPort ventureRepositoryPort;
    private final CommissionRatePort commissionRatePort;
    private final StudentDirectoryPort studentDirectoryPort;

    public VentureManagementService(
            VentureRepositoryPort ventureRepositoryPort,
            CommissionRatePort commissionRatePort,
            StudentDirectoryPort studentDirectoryPort
    ) {
        this.ventureRepositoryPort = ventureRepositoryPort;
        this.commissionRatePort = commissionRatePort;
        this.studentDirectoryPort = studentDirectoryPort;
    }

    @Override
    @Transactional
    public Venture createVenture(String keycloakId, VentureCommand command) {
        UUID studentId = resolveStudentId(keycloakId);
        Venture venture = Venture.create(studentId, toDetails(command), commissionRatePort.currentCommissionPct());
        return ventureRepositoryPort.save(venture);
    }

    @Override
    @Transactional
    public Venture updateVenture(String keycloakId, UUID ventureId, VentureCommand command) {
        UUID studentId = resolveStudentId(keycloakId);
        Venture current = findOwnedVenture(studentId, ventureId);
        Venture updated = current.update(toDetails(command), commissionRatePort.currentCommissionPct());
        return ventureRepositoryPort.save(updated);
    }

    @Override
    @Transactional
    public void deleteVenture(String keycloakId, UUID ventureId) {
        UUID studentId = resolveStudentId(keycloakId);
        findOwnedVenture(studentId, ventureId);
        ventureRepositoryPort.softDelete(ventureId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Venture> listMyVentures(String keycloakId) {
        return ventureRepositoryPort.findByStudentId(resolveStudentId(keycloakId));
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getCurrentCommissionPct() {
        return commissionRatePort.currentCommissionPct();
    }

    private UUID resolveStudentId(String keycloakId) {
        if (keycloakId == null || keycloakId.isBlank()) {
            throw new VentureAccessDeniedException("A valid student token is required");
        }
        return studentDirectoryPort.findUserIdByKeycloakId(keycloakId.trim())
                .orElseThrow(() -> new StudentProfileNotFoundException(
                        "Student profile not found. Call POST /api/v1/auth/sync after the first login."
                ));
    }

    private Venture findOwnedVenture(UUID studentId, UUID ventureId) {
        if (ventureId == null) {
            throw new VentureValidationException("Venture ID must not be null");
        }
        Venture venture = ventureRepositoryPort.findById(ventureId)
                .orElseThrow(() -> new VentureNotFoundException("Venture not found: " + ventureId));
        if (!venture.isOwnedBy(studentId)) {
            throw new VentureAccessDeniedException("Only the owner can change this venture");
        }
        return venture;
    }

    private static VentureDetails toDetails(VentureCommand command) {
        if (command == null) {
            throw new VentureValidationException("Venture data must not be null");
        }
        return command.toDetails();
    }
}
