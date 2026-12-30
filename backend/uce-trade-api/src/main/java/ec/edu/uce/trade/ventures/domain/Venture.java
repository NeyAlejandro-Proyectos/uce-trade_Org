package ec.edu.uce.trade.ventures.domain;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * A service offered by a UCE student (US-05, FR-05, FR-37).
 */
public record Venture(
        UUID id,
        UUID studentId,
        UUID categoryId,
        String title,
        String description,
        BigDecimal price,
        BigDecimal appliedCommissionPct,
        BigDecimal estimatedNetEarnings,
        VentureStatus status,
        String rejectionReason,
        Instant createdAt,
        Instant updatedAt
) {

    public static final int MAX_TITLE_LENGTH = 150;
    public static final int MAX_DESCRIPTION_LENGTH = 5000;
    public static final BigDecimal MAX_PRICE = new BigDecimal("99999.99");

    /**
     * Creates a new venture for a student. It always starts as {@code PENDING} and stores the
     * commission that applies today, so the student sees the net earnings before an admin
     * approves it.
     */
    public static Venture create(UUID studentId, VentureDetails details, BigDecimal currentCommissionPct) {
        if (studentId == null) {
            throw new VentureValidationException("Student must not be null");
        }
        VentureDetails valid = validate(details);
        CommissionPreview preview = CommissionPreview.calculate(valid.price(), currentCommissionPct);
        return new Venture(
                null,
                studentId,
                valid.categoryId(),
                valid.title(),
                valid.description(),
                preview.price(),
                preview.commissionPct(),
                preview.netEarnings(),
                VentureStatus.PENDING,
                null,
                null,
                null
        );
    }

    /**
     * Applies the owner's changes. An edited venture goes back to {@code PENDING} so an
     * admin reviews it again, and the commission is recalculated with today's percentage.
     */
    public Venture update(VentureDetails details, BigDecimal currentCommissionPct) {
        VentureDetails valid = validate(details);
        CommissionPreview preview = CommissionPreview.calculate(valid.price(), currentCommissionPct);
        return new Venture(
                id,
                studentId,
                valid.categoryId(),
                valid.title(),
                valid.description(),
                preview.price(),
                preview.commissionPct(),
                preview.netEarnings(),
                VentureStatus.PENDING,
                null,
                createdAt,
                updatedAt
        );
    }
        public static final int MAX_REJECTION_REASON_LENGTH = 500;

    /**
     * Admin decision on a pending venture (FR-06, FR-07). Only {@code APPROVED} or
     * {@code REJECTED} are valid, and only a {@code PENDING} venture can be reviewed.
     * The reason is kept only when the venture is rejected.
     */
    public Venture review(VentureStatus decision, String reason) {
        if (decision != VentureStatus.APPROVED && decision != VentureStatus.REJECTED) {
            throw new VentureValidationException("Status must be APPROVED or REJECTED");
        }
        if (status != VentureStatus.PENDING) {
            throw new VentureAlreadyReviewedException("Venture was already reviewed: " + status);
        }
        String cleanReason = null;
        if (decision == VentureStatus.REJECTED) {
            cleanReason = trimToNull(reason);
            if (cleanReason != null && cleanReason.length() > MAX_REJECTION_REASON_LENGTH) {
                throw new VentureValidationException(
                        "Rejection reason must not exceed " + MAX_REJECTION_REASON_LENGTH + " characters"
                );
            }
        }
        return new Venture(
                id,
                studentId,
                categoryId,
                title,
                description,
                price,
                appliedCommissionPct,
                estimatedNetEarnings,
                decision,
                cleanReason,
                createdAt,
                updatedAt
        );
    }

    public boolean isOwnedBy(UUID userId) {
        return userId != null && userId.equals(studentId);
    }

    private static VentureDetails validate(VentureDetails details) {
        if (details == null) {
            throw new VentureValidationException("Venture data must not be null");
        }
        if (details.categoryId() == null) {
            throw new VentureValidationException("Category must not be null");
        }
        String title = trimToNull(details.title());
        if (title == null) {
            throw new VentureValidationException("Title must not be blank");
        }
        if (title.length() > MAX_TITLE_LENGTH) {
            throw new VentureValidationException("Title must not exceed " + MAX_TITLE_LENGTH + " characters");
        }
        String description = trimToNull(details.description());
        if (description == null) {
            throw new VentureValidationException("Description must not be blank");
        }
        if (description.length() > MAX_DESCRIPTION_LENGTH) {
            throw new VentureValidationException(
                    "Description must not exceed " + MAX_DESCRIPTION_LENGTH + " characters"
            );
        }
        BigDecimal price = details.price();
        if (price == null || price.signum() <= 0) {
            throw new VentureValidationException("Price must be greater than 0");
        }
        if (price.compareTo(MAX_PRICE) > 0) {
            throw new VentureValidationException("Price must not exceed " + MAX_PRICE);
        }
        if (price.stripTrailingZeros().scale() > 2) {
            throw new VentureValidationException("Price must have at most 2 decimal places");
        }
        return new VentureDetails(details.categoryId(), title, description, price);
    }

    private static String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
