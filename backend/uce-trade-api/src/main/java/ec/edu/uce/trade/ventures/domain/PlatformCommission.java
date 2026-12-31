package ec.edu.uce.trade.ventures.domain;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Platform commission percentage managed by the admin (US-21, FR-38).
 */
public record PlatformCommission(BigDecimal commissionPct, Instant updatedAt) {

    public static final BigDecimal MIN_PCT = BigDecimal.ZERO;
    public static final BigDecimal MAX_PCT = new BigDecimal("100");

    /**
     * Checks that the percentage is between 0 and 100 (inclusive) with at most 2 decimals
     * and returns it with scale 2. Anything else is a {@link VentureValidationException}
     * (400 VALIDATION_ERROR).
     */
    public static BigDecimal validate(BigDecimal pct) {
        if (pct == null) {
            throw new VentureValidationException("Commission percentage must not be null");
        }
        if (pct.compareTo(MIN_PCT) < 0 || pct.compareTo(MAX_PCT) > 0) {
            throw new VentureValidationException("Commission percentage must be between 0 and 100");
        }
        if (pct.stripTrailingZeros().scale() > 2) {
            throw new VentureValidationException("Commission percentage must have at most 2 decimal places");
        }
        return pct.setScale(2);
    }
}