package ec.edu.uce.trade.identity.adapters.out.persistence;

import ec.edu.uce.trade.identity.domain.AccountType;
import ec.edu.uce.trade.identity.domain.User;
import ec.edu.uce.trade.identity.domain.UserRole;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_users_email", columnNames = "email"),
                @UniqueConstraint(name = "uk_users_keycloak_id", columnNames = "keycloak_id")
        }
)
public class UserJpaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "keycloak_id", nullable = false, length = 64)
    private String keycloakId;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "faculty", nullable = false, length = 150)
    private String faculty;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_type", nullable = false, length = 20)
    private AccountType accountType;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 30)
    private UserRole role;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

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
        this.createdAt = createdAt;
    }

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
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

    public User toDomain() {
        return new User(
                this.id,
                this.keycloakId,
                this.fullName,
                this.email,
                this.faculty,
                this.accountType,
                this.role,
                this.createdAt
        );
    }
}
