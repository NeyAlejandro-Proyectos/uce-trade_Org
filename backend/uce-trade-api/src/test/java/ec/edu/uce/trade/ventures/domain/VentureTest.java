package ec.edu.uce.trade.ventures.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class VentureTest {

    private static final UUID STUDENT_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final UUID CATEGORY_ID = UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456");
    private static final BigDecimal TEN_PERCENT = new BigDecimal("10.00");

    private static VentureDetails details(String price) {
        return new VentureDetails(
                CATEGORY_ID,
                "Custom Brand Identity & Logo Pack",
                "Logo design, color palette, and social media kit for small businesses.",
                new BigDecimal(price)
        );
    }

    @Test
    void createStartsAsPendingAndCalculatesNetEarnings() {
        Venture venture = Venture.create(STUDENT_ID, details("30.00"), TEN_PERCENT);

        assertThat(venture.status()).isEqualTo(VentureStatus.PENDING);
        assertThat(venture.studentId()).isEqualTo(STUDENT_ID);
        assertThat(venture.appliedCommissionPct()).isEqualByComparingTo("10.00");
        assertThat(venture.estimatedNetEarnings()).isEqualByComparingTo("27.00");
    }

    @Test
    void commissionIsRoundedToCents() {
        CommissionPreview preview = CommissionPreview.calculate(new BigDecimal("19.99"), new BigDecimal("12.5"));

        assertThat(preview.commissionAmount()).isEqualByComparingTo("2.50");
        assertThat(preview.netEarnings()).isEqualByComparingTo("17.49");
    }

    @Test
    void zeroCommissionKeepsTheWholePrice() {
        Venture venture = Venture.create(STUDENT_ID, details("15.00"), BigDecimal.ZERO);

        assertThat(venture.estimatedNetEarnings()).isEqualByComparingTo("15.00");
    }

    @Test
    void rejectsPriceOfZeroOrLess() {
        assertThatThrownBy(() -> Venture.create(STUDENT_ID, details("0"), TEN_PERCENT))
                .isInstanceOf(VentureValidationException.class)
                .hasMessageContaining("Price");
        assertThatThrownBy(() -> Venture.create(STUDENT_ID, details("-5.00"), TEN_PERCENT))
                .isInstanceOf(VentureValidationException.class);
    }

    @Test
    void rejectsPriceWithMoreThanTwoDecimals() {
        assertThatThrownBy(() -> Venture.create(STUDENT_ID, details("10.999"), TEN_PERCENT))
                .isInstanceOf(VentureValidationException.class)
                .hasMessageContaining("decimal");
    }

    @Test
    void rejectsMissingCategoryTitleOrDescription() {
        assertThatThrownBy(() -> Venture.create(STUDENT_ID,
                new VentureDetails(null, "Title", "Description", BigDecimal.TEN), TEN_PERCENT))
                .hasMessageContaining("Category");
        assertThatThrownBy(() -> Venture.create(STUDENT_ID,
                new VentureDetails(CATEGORY_ID, " ", "Description", BigDecimal.TEN), TEN_PERCENT))
                .hasMessageContaining("Title");
        assertThatThrownBy(() -> Venture.create(STUDENT_ID,
                new VentureDetails(CATEGORY_ID, "Title", "", BigDecimal.TEN), TEN_PERCENT))
                .hasMessageContaining("Description");
    }

    @Test
    void rejectsCommissionOutsideZeroToOneHundred() {
        assertThatThrownBy(() -> Venture.create(STUDENT_ID, details("30.00"), new BigDecimal("150")))
                .isInstanceOf(VentureValidationException.class)
                .hasMessageContaining("Commission");
    }

    @Test
    void updateGoesBackToPendingAndRecalculatesCommission() {
        Venture approved = new Venture(
                UUID.randomUUID(), STUDENT_ID, CATEGORY_ID, "Old title", "Old description",
                new BigDecimal("30.00"), TEN_PERCENT, new BigDecimal("27.00"),
                VentureStatus.REJECTED, "Missing details",
                Instant.parse("2026-12-01T15:00:00Z"), null
        );

        Venture updated = approved.update(details("50.00"), new BigDecimal("20.00"));

        assertThat(updated.id()).isEqualTo(approved.id());
        assertThat(updated.studentId()).isEqualTo(STUDENT_ID);
        assertThat(updated.status()).isEqualTo(VentureStatus.PENDING);
        assertThat(updated.rejectionReason()).isNull();
        assertThat(updated.estimatedNetEarnings()).isEqualByComparingTo("40.00");
        assertThat(updated.createdAt()).isEqualTo(approved.createdAt());
    }

    @Test
    void onlyTheStudentOwnsTheVenture() {
        Venture venture = Venture.create(STUDENT_ID, details("30.00"), TEN_PERCENT);

        assertThat(venture.isOwnedBy(STUDENT_ID)).isTrue();
        assertThat(venture.isOwnedBy(UUID.randomUUID())).isFalse();
        assertThat(venture.isOwnedBy(null)).isFalse();
    }
}
