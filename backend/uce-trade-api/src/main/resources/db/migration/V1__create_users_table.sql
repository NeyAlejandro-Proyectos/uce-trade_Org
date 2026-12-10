-- UT-115: users table as it was created by Hibernate in Sprint 2 (US-01, US-02).
-- IF NOT EXISTS keeps this safe on databases that already have the table (QA, production).

CREATE TABLE IF NOT EXISTS users (
    id           UUID                        NOT NULL,
    keycloak_id  VARCHAR(64)                 NOT NULL,
    full_name    VARCHAR(150)                NOT NULL,
    email        VARCHAR(255)                NOT NULL,
    faculty      VARCHAR(150),
    account_type VARCHAR(20)                 NOT NULL,
    role         VARCHAR(30)                 NOT NULL,
    created_at   TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_keycloak_id UNIQUE (keycloak_id)
);
