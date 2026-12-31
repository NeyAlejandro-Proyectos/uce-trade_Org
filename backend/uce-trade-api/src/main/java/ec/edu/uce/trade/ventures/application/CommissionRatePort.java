package ec.edu.uce.trade.ventures.application;

import java.math.BigDecimal;

/**
 * Source of the active platform commission percentage (FR-37, FR-38).
 * US-21 (UT-54) will replace the default implementation with the admin-managed value.
 */
public interface CommissionRatePort {

    BigDecimal currentCommissionPct();
}
