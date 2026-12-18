package ec.edu.uce.trade.shared.persistence;

/**
 * Lifecycle of a database row. Rows are never removed; they move to {@code DELETED}.
 */
public enum RecordStatus {
    ACTIVE,
    DELETED
}
