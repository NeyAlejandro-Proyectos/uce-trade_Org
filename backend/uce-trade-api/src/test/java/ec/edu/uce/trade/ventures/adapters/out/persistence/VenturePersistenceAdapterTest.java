package ec.edu.uce.trade.ventures.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.shared.persistence.RecordStatus;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureDetails;
import ec.edu.uce.trade.ventures.domain.VentureNotFoundException;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VenturePersistenceAdapterTest {

    private static final UUID STUDENT_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final UUID CATEGORY_ID = UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456");
    private static final UUID VENTURE_ID = UUID.fromString("a1b2c3d4-5678-90ab-cdef-112233445566");

    @Mock
    private SpringDataVentureRepository springDataVentureRepository;

    @InjectMocks
    private VenturePersistenceAdapter adapter;

    private static Venture newVenture() {
        return Venture.create(
                STUDENT_ID,
                new VentureDetails(CATEGORY_ID, "Logo Pack", "Logo design", new BigDecimal("30.00")),
                new BigDecimal("10.00")
        );
    }

    @Test
    void softDeleteKeepsTheRowAndMarksItDeleted() {
        VentureJpaEntity entity = VentureJpaEntity.fromDomain(newVenture());
        when(springDataVentureRepository.findById(VENTURE_ID)).thenReturn(Optional.of(entity));

        adapter.softDelete(VENTURE_ID);

        verify(springDataVentureRepository).saveAndFlush(entity);
        assertThat(entity.isDeleted()).isTrue();
        assertThat(entity.getDeletedAt()).isNotNull();
        assertThat(entity.getDeletedBy()).isEqualTo("system");
        assertThat(entity.getRecordStatus()).isEqualTo(RecordStatus.DELETED);
    }

    @Test
    void softDeleteOfMissingVentureThrowsNotFound() {
        when(springDataVentureRepository.findById(VENTURE_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> adapter.softDelete(VENTURE_ID))
                .isInstanceOf(VentureNotFoundException.class);
    }

    @Test
    void saveOfNewVentureCreatesEntity() {
        when(springDataVentureRepository.saveAndFlush(any(VentureJpaEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Venture saved = adapter.save(newVenture());

        assertThat(saved.studentId()).isEqualTo(STUDENT_ID);
        assertThat(saved.estimatedNetEarnings()).isEqualByComparingTo("27.00");
    }
}
