package ec.edu.uce.trade.ventures.adapters.out.persistence;

import ec.edu.uce.trade.ventures.application.CommissionRatePort;
import ec.edu.uce.trade.ventures.application.PlatformCommissionPort;
import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reads and writes the platform commission in {@code platform_configs} (US-21).
 * If the row is missing it falls back to {@code ucetrade.commission.default-pct} (10% by default).
 */
@Component
public class PlatformConfigPersistenceAdapter implements CommissionRatePort, PlatformCommissionPort {

    static final String COMMISSION_KEY = "COMMISSION_PCT";

    private final SpringDataPlatformConfigRepository repository;
    private final BigDecimal defaultCommissionPct;

    public PlatformConfigPersistenceAdapter(
            SpringDataPlatformConfigRepository repository,
            @Value("${ucetrade.commission.default-pct:10.00}") BigDecimal defaultCommissionPct
    ) {
        this.repository = repository;
        this.defaultCommissionPct = defaultCommissionPct;
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal currentCommissionPct() {
        return repository.findByConfigKey(COMMISSION_KEY)
                .map(entity -> new BigDecimal(entity.getConfigValue()))
                .orElse(defaultCommissionPct);
    }

    @Override
    @Transactional
    public PlatformCommission save(BigDecimal commissionPct) {
        PlatformConfigJpaEntity entity = repository.findByConfigKey(COMMISSION_KEY)
                .orElseGet(() -> PlatformConfigJpaEntity.create(COMMISSION_KEY, commissionPct.toPlainString()));
        entity.setConfigValue(commissionPct.toPlainString());
        PlatformConfigJpaEntity saved = repository.saveAndFlush(entity);
        return new PlatformCommission(commissionPct, saved.getUpdatedAt());
    }
}