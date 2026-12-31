package ec.edu.uce.trade.ventures.adapters.out.persistence;

import ec.edu.uce.trade.shared.persistence.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** {@code platform_configs} table: one row per admin-managed setting, with audit columns. */
@Entity
@Table(name = "platform_configs")
public class PlatformConfigJpaEntity extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "config_key", nullable = false, length = 64, unique = true)
    private String configKey;

    @Column(name = "config_value", nullable = false, length = 255)
    private String configValue;

    protected PlatformConfigJpaEntity() {
    }

    public static PlatformConfigJpaEntity create(String configKey, String configValue) {
        PlatformConfigJpaEntity entity = new PlatformConfigJpaEntity();
        entity.configKey = configKey;
        entity.configValue = configValue;
        return entity;
    }

    public UUID getId() {
        return id;
    }

    public String getConfigKey() {
        return configKey;
    }

    public String getConfigValue() {
        return configValue;
    }

    public void setConfigValue(String configValue) {
        this.configValue = configValue;
    }
}