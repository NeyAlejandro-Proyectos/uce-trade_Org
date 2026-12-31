package ec.edu.uce.trade.ventures.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class PlatformCommissionTest {

    @Test
    void acceptsTheLimitsAndDecimals() {
        assertThat(PlatformCommission.validate(new BigDecimal("0"))).isEqualByComparingTo("0.00");
        assertThat(PlatformCommission.validate(new BigDecimal("100"))).isEqualByComparingTo("100.00");
        assertThat(PlatformCommission.validate(new BigDecimal("12.5"))).isEqualTo(new BigDecimal("12.50"));
    }

    @Test
    void rejectsValuesBelowZero() {
        assertThatThrownBy(() -> PlatformCommission.validate(new BigDecimal("-0.01")))
                .isInstanceOf(VentureValidationException.class);
    }

    @Test
    void rejectsValuesAboveOneHundred() {
        assertThatThrownBy(() -> PlatformCommission.validate(new BigDecimal("100.01")))
                .isInstanceOf(VentureValidationException.class);
    }

    @Test
    void rejectsNullAndTooManyDecimals() {
        assertThatThrownBy(() -> PlatformCommission.validate(null))
                .isInstanceOf(VentureValidationException.class);
        assertThatThrownBy(() -> PlatformCommission.validate(new BigDecimal("10.123")))
                .isInstanceOf(VentureValidationException.class);
    }
}