package ec.edu.uce.trade.ventures.domain;

/**
 * Moderation status of a venture (FR-05 to FR-07). New and edited ventures wait for an
 * admin as {@code PENDING}.
 */
public enum VentureStatus {
    PENDING,
    APPROVED,
    REJECTED
}
