package ec.edu.uce.trade.ventures.adapters.out.persistence;

import ec.edu.uce.trade.shared.persistence.AuditableEntity;
import ec.edu.uce.trade.ventures.domain.Venture;
import ec.edu.uce.trade.ventures.domain.VentureStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;
import org.hibernate.annotations.SQLRestriction;
import java.time.Instant;

/**
 * {@code ventures} table (Data Model, UT-9). Soft-deleted rows are kept but hidden from
 * every query by the {@code deleted_at IS NULL} restriction.
 */
@Entity
@Table(
        name = "ventures",
        indexes = {
                @Index(name = "idx_ventures_status_category", columnList = "status, category_id"),
                @Index(name = "idx_ventures_student", columnList = "student_id")
        }
)
@SQLRestriction("deleted_at IS NULL")
public class VentureJpaEntity extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "category_id", nullable = false)
    private UUID categoryId;

    @Column(name = "title", nullable = false, length = Venture.MAX_TITLE_LENGTH)
    private String title;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "applied_commission_pct", nullable = false, precision = 5, scale = 2)
    private BigDecimal appliedCommissionPct;

    @Column(name = "estimated_net_earnings", nullable = false, precision = 10, scale = 2)
    private BigDecimal estimatedNetEarnings;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private VentureStatus status;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "total_sales")
    private Integer totalSales;

    @Column(name = "average_rating", precision = 3, scale = 2)
    private BigDecimal averageRating;
    
    @Column(name = "reviewed_by", length = 64)
    private String reviewedBy;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    protected VentureJpaEntity() {
    }

    public static VentureJpaEntity fromDomain(Venture venture) {
        VentureJpaEntity entity = new VentureJpaEntity();
        entity.id = venture.id();
        entity.studentId = venture.studentId();
        entity.totalSales = 0;
        entity.apply(venture);
        return entity;
    }

    /**
     * Copies the fields a student can change (and the moderation fields that change with
     * them) onto this managed entity, keeping the owner, sales stats and audit columns.
     */
    public void apply(Venture venture) {
        this.categoryId = venture.categoryId();
        this.title = venture.title();
        this.description = venture.description();
        this.price = venture.price();
        this.appliedCommissionPct = venture.appliedCommissionPct();
        this.estimatedNetEarnings = venture.estimatedNetEarnings();
        this.status = venture.status();
        this.rejectionReason = venture.rejectionReason();
    }
    
    public boolean isPending() {
        return status == VentureStatus.PENDING;
    }

    /** Records the admin who approved or rejected the venture (FR-30). */
    public void markReviewed(String reviewedBy, Instant reviewedAt) {
        this.reviewedBy = reviewedBy;
        this.reviewedAt = reviewedAt;
    }

    public Venture toDomain() {
        return new Venture(
                id,
                studentId,
                categoryId,
                title,
                description,
                price,
                appliedCommissionPct,
                estimatedNetEarnings,
                status,
                rejectionReason,
                getCreatedAt(),
                getUpdatedAt()
        );
    }

    public UUID getId() {
        return id;
    }
}
