package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import java.math.BigDecimal;

/** Lets the UCE admin change the platform commission (US-21, FR-38). */
public interface UpdateCommissionUseCase {

    PlatformCommission updateCommission(BigDecimal commissionPct);
}