package ec.edu.uce.trade.identity.adapters.out.persistence;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserProfile;
import ec.edu.uce.trade.identity.domain.UserRole;
import ec.edu.uce.trade.shared.persistence.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.SQLRestriction;

/**
 * {@code users} table. Soft-deleted users are kept but hidden from every query.
 */
@Entity
@SQLRestriction("deleted_at IS NULL")
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_users_email", columnNames = "email"),
                @UniqueConstraint(name = "uk_users_keycloak_id", columnNames = "keycloak_id")
        }
)
public class UserJpaEntity extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "keycloak_id", nullable = false, length = 64)
    private String keycloakId;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "faculty", nullable = true, length = 150)
    private String faculty;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_type", nullable = false, length = 20)
    private AccountType accountType;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 30)
    private UserRole role;

    @Column(name = "bio", length = UserProfile.MAX_BIO_LENGTH)
    private String bio;

    /** Private field: only returned to the profile owner (FR-04). */
    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "avatar_url", length = UserProfile.MAX_AVATAR_URL_LENGTH)
    private String avatarUrl;

    protected UserJpaEntity() {
    }

    private UserJpaEntity(
            UUID id,
            String keycloakId,
            String fullName,
            String email,
            String faculty,
            AccountType accountType,
            UserRole role,
            Instant createdAt
    ) {
        this.id = id;
        this.keycloakId = keycloakId;
        this.fullName = fullName;
        this.email = email;
        this.faculty = faculty;
        this.accountType = accountType;
        this.role = role;
        setCreatedAt(createdAt);
    }

    public static UserJpaEntity fromDomain(User user) {
        return new UserJpaEntity(
                user.id(),
                user.keycloakId(),
                user.fullName(),
                user.email(),
                user.faculty(),
                user.accountType(),
                user.role(),
                user.createdAt()
        );
    }

    /**
     * Copies the identity fields of an existing user onto this managed entity, keeping the
     * profile fields (bio, phone, avatar) and the audit columns that the {@link User} record
     * does not carry.
     */
    public void applyIdentity(User user) {
        this.keycloakId = user.keycloakId();
        this.fullName = user.fullName();
        this.email = user.email();
        this.faculty = user.faculty();
        this.accountType = user.accountType();
        this.role = user.role();
    }

    /**
     * Copies the editable profile fields (PUT /api/v1/users/me).
     */
    public void applyProfile(UserProfile profile) {
        this.fullName = profile.fullName();
        this.faculty = profile.faculty();
        this.bio = profile.bio();
        this.phone = profile.phone();
        this.avatarUrl = profile.avatarUrl();
    }

    public User toDomain() {
        return new User(
                this.id,
                this.keycloakId,
                this.fullName,
                this.email,
                this.faculty,
                this.accountType,
                this.role,
                getCreatedAt()
        );
    }

    public UserProfile toProfile() {
        return new UserProfile(
                this.id,
                this.keycloakId,
                this.email,
                this.role,
                this.accountType,
                this.fullName,
                this.faculty,
                this.bio,
                this.phone,
                this.avatarUrl,
                getCreatedAt(),
                getUpdatedAt()
        );
    }

    public UUID getId() {
        return id;
    }
}
