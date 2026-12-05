package ec.edu.uce.trade.ventures.adapters.out.config;

import ec.edu.uce.trade.ventures.application.CommissionRatePort;
import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Reads the platform commission from configuration ({@code ucetrade.commission.default-pct},
 * 10% by default). Temporary until US-21 (UT-54) lets the admin change it in
 * {@code platform_configs}.
 */
@Component
public class PropertiesCommissionRateAdapter implements CommissionRatePort {

    private final BigDecimal defaultCommissionPct;

    public PropertiesCommissionRateAdapter(
            @Value("${ucetrade.commission.default-pct:10.00}") BigDecimal defaultCommissionPct
    ) {
        this.defaultCommissionPct = defaultCommissionPct;
    }

    @Override
    public BigDecimal currentCommissionPct() {
        return defaultCommissionPct;
    }
}
