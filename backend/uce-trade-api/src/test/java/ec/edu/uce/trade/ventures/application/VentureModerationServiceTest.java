package ec.edu.uce.trade.ventures.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureAccessDeniedException;
import ec.edu.uce.trade.ventures.domain.VentureAlreadyReviewedException;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import ec.edu.uce.trade.ventures.domain.VentureValidationException;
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
class VentureModerationServiceTest {

    private static final String ADMIN_ID = "kc-admin-1";
    private static final UUID VENTURE_ID = UUID.fromString("a1b2c3d4-5678-90ab-cdef-112233445566");

    @Mock
    private VentureRepositoryPort ventureRepositoryPort;

    @InjectMocks
    private VentureModerationService service;

    private static Venture venture(VentureStatus status) {
        return new Venture(
                VENTURE_ID,
                UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab"),
                UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456"),
                "Logo pack", "Logo design for small businesses.",
                new BigDecimal("30.00"), new BigDecimal("10.00"), new BigDecimal("27.00"),
                status, null, Instant.parse("2026-11-25T01:32:00Z"), null
        );
    }

    @Test
    void listsPendingVentures() {
        when(ventureRepositoryPort.findByStatus(VentureStatus.PENDING)).thenReturn(List.of(venture(VentureStatus.PENDING)));

        assertThat(service.listPendingVentures()).hasSize(1);
    }

    @Test
    void emptyQueueReturnsEmptyList() {
        when(ventureRepositoryPort.findByStatus(VentureStatus.PENDING)).thenReturn(List.of());

        assertThat(service.listPendingVentures()).isEmpty();
    }

    @Test
    void approvesPendingVentureAndRecordsAdmin() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(venture(VentureStatus.PENDING)));
        when(ventureRepositoryPort.saveModeration(any(Venture.class), eq(ADMIN_ID), any(Instant.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Venture result = service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.APPROVED, "ignored");

        assertThat(result.status()).isEqualTo(VentureStatus.APPROVED);
        assertThat(result.rejectionReason()).isNull();
    }

    @Test
    void rejectsPendingVentureWithReason() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(venture(VentureStatus.PENDING)));
        when(ventureRepositoryPort.saveModeration(any(Venture.class), eq(ADMIN_ID), any(Instant.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Venture result = service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.REJECTED, "  Duplicated  ");

        assertThat(result.status()).isEqualTo(VentureStatus.REJECTED);
        assertThat(result.rejectionReason()).isEqualTo("Duplicated");
    }

    @Test
    void rejectionReasonIsOptional() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(venture(VentureStatus.PENDING)));
        when(ventureRepositoryPort.saveModeration(any(Venture.class), eq(ADMIN_ID), any(Instant.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Venture result = service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.REJECTED, null);

        assertThat(result.rejectionReason()).isNull();
    }

    @Test
    void unknownVentureIsNotFound() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.APPROVED, null))
                .isInstanceOf(VentureNotFoundException.class);
    }

    @Test
    void alreadyReviewedVentureIsAConflict() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(venture(VentureStatus.APPROVED)));

        assertThatThrownBy(() -> service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.REJECTED, null))
                .isInstanceOf(VentureAlreadyReviewedException.class);
        verify(ventureRepositoryPort, never()).saveModeration(any(), any(), any());
    }

    @Test
    void pendingIsNotAValidDecision() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(venture(VentureStatus.PENDING)));

        assertThatThrownBy(() -> service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.PENDING, null))
                .isInstanceOf(VentureValidationException.class);
    }

    @Test
    void tooLongReasonIsRejected() {
        when(ventureRepositoryPort.findById(VENTURE_ID)).thenReturn(Optional.of(venture(VentureStatus.PENDING)));

        assertThatThrownBy(() -> service.reviewVenture(ADMIN_ID, VENTURE_ID, VentureStatus.REJECTED, "x".repeat(501)))
                .isInstanceOf(VentureValidationException.class);
    }

    @Test
    void blankAdminTokenIsForbidden() {
        assertThatThrownBy(() -> service.reviewVenture(" ", VENTURE_ID, VentureStatus.APPROVED, null))
                .isInstanceOf(VentureAccessDeniedException.class);
    }
}