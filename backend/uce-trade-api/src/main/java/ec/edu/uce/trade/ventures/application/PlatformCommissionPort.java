package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import java.math.BigDecimal;

/** Stores the admin-managed commission (US-21). Reading it is done through {@link CommissionRatePort}. */
public interface PlatformCommissionPort {

    PlatformCommission save(BigDecimal commissionPct);
}