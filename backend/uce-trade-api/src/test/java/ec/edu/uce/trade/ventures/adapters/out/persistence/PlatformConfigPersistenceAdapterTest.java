package ec.edu.uce.trade.ventures.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.ventures.domain.PlatformCommission;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PlatformConfigPersistenceAdapterTest {

    private static final String KEY = PlatformConfigPersistenceAdapter.COMMISSION_KEY;

    @Mock
    private SpringDataPlatformConfigRepository repository;

    private PlatformConfigPersistenceAdapter adapter;

    @BeforeEach
    void setUp() {
        adapter = new PlatformConfigPersistenceAdapter(repository, new BigDecimal("10.00"));
    }

    @Test
    void currentCommissionReadsTheStoredValue() {
        when(repository.findByConfigKey(KEY))
                .thenReturn(Optional.of(PlatformConfigJpaEntity.create(KEY, "12.50")));

        assertThat(adapter.currentCommissionPct()).isEqualByComparingTo("12.50");
    }

    @Test
    void currentCommissionFallsBackToTheDefaultWhenTheRowIsMissing() {
        when(repository.findByConfigKey(KEY)).thenReturn(Optional.empty());

        assertThat(adapter.currentCommissionPct()).isEqualByComparingTo("10.00");
    }

    @Test
    void saveUpdatesTheExistingRow() {
        PlatformConfigJpaEntity existing = PlatformConfigJpaEntity.create(KEY, "10.00");
        when(repository.findByConfigKey(KEY)).thenReturn(Optional.of(existing));
        when(repository.saveAndFlush(any(PlatformConfigJpaEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        PlatformCommission result = adapter.save(new BigDecimal("15.00"));

        assertThat(result.commissionPct()).isEqualByComparingTo("15.00");
        assertThat(existing.getConfigValue()).isEqualTo("15.00");
    }

    @Test
    void saveCreatesTheRowWhenItIsMissing() {
        when(repository.findByConfigKey(KEY)).thenReturn(Optional.empty());
        when(repository.saveAndFlush(any(PlatformConfigJpaEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        adapter.save(new BigDecimal("20.00"));

        ArgumentCaptor<PlatformConfigJpaEntity> captor = ArgumentCaptor.forClass(PlatformConfigJpaEntity.class);
        verify(repository).saveAndFlush(captor.capture());
        assertThat(captor.getValue().getConfigKey()).isEqualTo(KEY);
        assertThat(captor.getValue().getConfigValue()).isEqualTo("20.00");
    }
}