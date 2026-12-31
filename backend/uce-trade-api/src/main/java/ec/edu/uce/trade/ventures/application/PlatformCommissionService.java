package ec.edu.uce.trade.ventures.application;

import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import java.math.BigDecimal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PlatformCommissionService implements UpdateCommissionUseCase {

    private static final Logger LOG = LoggerFactory.getLogger(PlatformCommissionService.class);

    private final PlatformCommissionPort platformCommissionPort;

    public PlatformCommissionService(PlatformCommissionPort platformCommissionPort) {
        this.platformCommissionPort = platformCommissionPort;
    }

    @Override
    @Transactional
    public PlatformCommission updateCommission(BigDecimal commissionPct) {
        BigDecimal valid = PlatformCommission.validate(commissionPct);
        PlatformCommission saved = platformCommissionPort.save(valid);
        LOG.info("Platform commission set to {}%", saved.commissionPct());
        return saved;
    }
}