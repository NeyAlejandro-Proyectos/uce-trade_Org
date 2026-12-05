package ec.edu.uce.trade.ventures.application;

import java.math.BigDecimal;

/**
 * Returns the active platform commission so the venture form can preview net earnings
 * before the student submits it (FR-37).
 */
public interface GetCurrentCommissionUseCase {

    BigDecimal getCurrentCommissionPct();
}
