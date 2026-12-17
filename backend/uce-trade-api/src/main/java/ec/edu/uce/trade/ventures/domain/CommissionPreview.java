package ec.edu.uce.trade.ventures.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Price, platform commission and the student's net earnings (FR-37).
 * Example: price 30.00 with a 10% commission leaves 27.00 for the student.
 */
public record CommissionPreview(
        BigDecimal price,
        BigDecimal commissionPct,
        BigDecimal commissionAmount,
        BigDecimal netEarnings
) {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");

    public static CommissionPreview calculate(BigDecimal price, BigDecimal commissionPct) {
        if (price == null || price.signum() <= 0) {
            throw new VentureValidationException("Price must be greater than 0");
        }
        if (commissionPct == null
                || commissionPct.signum() < 0
                || commissionPct.compareTo(ONE_HUNDRED) > 0) {
            throw new VentureValidationException("Commission percentage must be between 0 and 100");
        }
        BigDecimal normalizedPrice = price.setScale(2, RoundingMode.HALF_UP);
        BigDecimal normalizedPct = commissionPct.setScale(2, RoundingMode.HALF_UP);
        BigDecimal commissionAmount = normalizedPrice
                .multiply(normalizedPct)
                .divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
        BigDecimal netEarnings = normalizedPrice.subtract(commissionAmount);
        return new CommissionPreview(normalizedPrice, normalizedPct, commissionAmount, netEarnings);
    }
}
