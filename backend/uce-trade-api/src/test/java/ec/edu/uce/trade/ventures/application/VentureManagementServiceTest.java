package ec.edu.uce.trade.ventures.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.ventures.domain.StudentProfileNotFoundException;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VentureManagementServiceTest {

    private static final String KEYCLOAK_ID = "kc-student-1";
    private static final UUID STUDENT_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final UUID OTHER_STUDENT_ID = UUID.fromString("11111111-2222-3333-4444-555555555555");
    private static final UUID VENTURE_ID = UUID.fromString("a1b2c3d4-5678-90ab-cdef-112233445566");
    private static final UUID CATEGORY_ID = UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456");

    @Mock
    private VentureRepositoryPort ventureRepositoryPort;

    @Mock
    private CommissionRatePort commissionRatePort;

    @Mock
    private StudentDirectoryPort studentDirectoryPort;

    @InjectMocks
    private VentureManagementService service;

    private static VentureCommand command(String price) {
        return new VentureCommand(
                CATEGORY_ID,
                "Custom Brand Identity & Logo Pack",
                "Logo design, color palette, and social media kit for small businesses.",
                new BigDecimal(price)
        );
    }

    private static Venture storedVenture(UUID ownerId) {
        return new Venture(
                VENTURE_ID, ownerId, CATEGORY_ID, "Old title", "Old description",
                new BigDecimal("30.00"), new BigDecimal("10.00"), new BigDecimal("27.00"),
                VentureStatus.APPROVED, null, Instant.parse("2026-12-01T15:00:00Z"), null
        );
    }

    @Test
    void createVentureLinksItToTheCallerAndStartsPending() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(commissionRatePort.currentCommissionPct()).thenReturn(new BigDecimal("10.00"));
        when(ventureRepositoryPort.save(any(Venture.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Venture created = service.createVenture(KEYCLOAK_ID, command("30.00"));

        assertThat(created.studentId()).isEqualTo(STUDENT_ID);
        assertThat(created.status()).isEqualTo(VentureStatus.PENDING);
        assertThat(created.estimatedNetEarnings()).isEqualByComparingTo("27.00");
    }

    @Test
    void createVentureFailsWhenStudentIsNotSynced() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.createVenture(KEYCLOAK_ID, command("30.00")))
                .isInstanceOf(StudentProfileNotFoundException.class);
        verify(ventureRepositoryPort, never()).save(any(Venture.class));
    }

    @Test
    void ownerCanUpdateTheirVenture() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(storedVenture(STUDENT_ID)));
        when(commissionRatePort.currentCommissionPct()).thenReturn(new BigDecimal("10.00"));
        when(ventureRepositoryPort.save(any(Venture.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Venture updated = service.updateVenture(KEYCLOAK_ID, VENTURE_ID, command("40.00"));

        assertThat(updated.id()).isEqualTo(VENTURE_ID);
        assertThat(updated.price()).isEqualByComparingTo("40.00");
        assertThat(updated.estimatedNetEarnings()).isEqualByComparingTo("36.00");
        assertThat(updated.status()).isEqualTo(VentureStatus.PENDING);
    }

    @Test
    void anotherStudentCannotUpdateTheVenture() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(storedVenture(OTHER_STUDENT_ID)));

        assertThatThrownBy(() -> service.updateVenture(KEYCLOAK_ID, VENTURE_ID, command("40.00")))
                .isInstanceOf(VentureAccessDeniedException.class);
        verify(ventureRepositoryPort, never()).save(any(Venture.class));
    }

    @Test
    void updatingAMissingVentureReturnsNotFound() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.updateVenture(KEYCLOAK_ID, VENTURE_ID, command("40.00")))
                .isInstanceOf(VentureNotFoundException.class);
    }

    @Test
    void ownerCanSoftDeleteTheirVenture() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(storedVenture(STUDENT_ID)));

        service.deleteVenture(KEYCLOAK_ID, VENTURE_ID);

        verify(ventureRepositoryPort).softDelete(VENTURE_ID);
    }

    @Test
    void anotherStudentCannotDeleteTheVenture() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(storedVenture(OTHER_STUDENT_ID)));

        assertThatThrownBy(() -> service.deleteVenture(KEYCLOAK_ID, VENTURE_ID))
                .isInstanceOf(VentureAccessDeniedException.class);
        verify(ventureRepositoryPort, never()).softDelete(any(UUID.class));
    }

    @Test
    void listMyVenturesOnlyAsksForTheCallersVentures() {
        when(studentDirectoryPort.findUserIdByKeycloakId(KEYCLOAK_ID)).thenReturn(Optional.of(STUDENT_ID));
        when(ventureRepositoryPort.findByStudentId(STUDENT_ID)).thenReturn(List.of(storedVenture(STUDENT_ID)));

        List<Venture> ventures = service.listMyVentures(KEYCLOAK_ID);

        assertThat(ventures).hasSize(1);
        assertThat(ventures.get(0).studentId()).isEqualTo(STUDENT_ID);
    }

    @Test
    void returnsTheCurrentCommission() {
        when(commissionRatePort.currentCommissionPct()).thenReturn(new BigDecimal("10.00"));

        assertThat(service.getCurrentCommissionPct()).isEqualByComparingTo("10.00");
    }
}
