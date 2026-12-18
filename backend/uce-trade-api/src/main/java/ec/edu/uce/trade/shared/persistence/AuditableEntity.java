package ec.edu.uce.trade.shared.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.PrePersist;
import java.time.Instant;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

/**
 * Audit columns shared by every relational table.
 *
 * <p>Records who created and last modified a row and when. Rows are never physically
 * deleted: {@link #markDeleted(String)} fills {@code deleted_by} / {@code deleted_at}
 * and switches {@code record_status} to {@link RecordStatus#DELETED} (soft delete).
 *
 * <p>{@code record_status} is used instead of {@code status} so it does not clash with
 * business status columns such as {@code ventures.status} (PENDING / APPROVED / REJECTED).
 *
 * <p>New columns are nullable so Hibernate can add them to tables that already have rows.
 */
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class AuditableEntity {

    @CreatedBy
    @Column(name = "created_by", length = 64, updatable = false)
    private String createdBy;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedBy
    @Column(name = "updated_by", length = 64)
    private String updatedBy;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "deleted_by", length = 64)
    private String deletedBy;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "record_status", length = 20)
    private RecordStatus recordStatus;

    @PrePersist
    void initializeAuditDefaults() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
        if (this.recordStatus == null) {
            this.recordStatus = RecordStatus.ACTIVE;
        }
    }

    /**
     * Soft-deletes the row: it stays in the table but is marked as deleted.
     */
    public void markDeleted(String deletedBy) {
        this.deletedBy = deletedBy;
        this.deletedAt = Instant.now();
        this.recordStatus = RecordStatus.DELETED;
    }

    public boolean isDeleted() {
        return this.deletedAt != null || this.recordStatus == RecordStatus.DELETED;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    protected void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public String getUpdatedBy() {
        return updatedBy;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }

    public RecordStatus getRecordStatus() {
        return recordStatus;
    }
}
