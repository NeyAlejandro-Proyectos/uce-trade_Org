package ec.edu.uce.trade.ventures.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import ec.edu.uce.trade.ventures.domain.VentureValidationException;
import java.math.BigDecimal;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PlatformCommissionServiceTest {

    @Mock
    private PlatformCommissionPort platformCommissionPort;

    @InjectMocks
    private PlatformCommissionService service;

    @Test
    void savesAValidCommission() {
        Instant now = Instant.parse("2026-12-30T10:00:00Z");
        when(platformCommissionPort.save(new BigDecimal("12.50")))
                .thenReturn(new PlatformCommission(new BigDecimal("12.50"), now));

        PlatformCommission result = service.updateCommission(new BigDecimal("12.5"));

        assertThat(result.commissionPct()).isEqualByComparingTo("12.50");
        assertThat(result.updatedAt()).isEqualTo(now);
    }

    @Test
    void doesNotSaveAnInvalidCommission() {
        assertThatThrownBy(() -> service.updateCommission(new BigDecimal("150")))
                .isInstanceOf(VentureValidationException.class);
        verify(platformCommissionPort, never()).save(any());
    }
}