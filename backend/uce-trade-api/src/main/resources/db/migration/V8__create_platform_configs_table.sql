-- UT-136 / US-21 (FR-38): admin-managed platform configuration, starting with the commission.

CREATE TABLE IF NOT EXISTS platform_configs (
    id            UUID                        NOT NULL,
    config_key    VARCHAR(64)                 NOT NULL,
    config_value  VARCHAR(255)                NOT NULL,

    created_by    VARCHAR(64),
    created_at    TIMESTAMP(6) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_by    VARCHAR(64),
    updated_at    TIMESTAMP(6) WITH TIME ZONE,
    deleted_by    VARCHAR(64),
    deleted_at    TIMESTAMP(6) WITH TIME ZONE,
    record_status VARCHAR(20)                 NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT platform_configs_pkey PRIMARY KEY (id),
    CONSTRAINT uq_platform_configs_key UNIQUE (config_key),
    CONSTRAINT ck_platform_configs_record_status CHECK (record_status IN ('ACTIVE', 'DELETED'))
);

-- Seed the current default commission (10%). Safe to run twice.
INSERT INTO platform_configs (id, config_key, config_value, created_by)
VALUES ('00000000-0000-0000-0000-0000000000c1', 'COMMISSION_PCT', '10.00', 'system')
ON CONFLICT (config_key) DO NOTHING;