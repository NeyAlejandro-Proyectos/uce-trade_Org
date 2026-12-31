-- UT-98 / UT-115: ventures table (Data Model, US-05) with audit columns and soft delete.

CREATE TABLE IF NOT EXISTS ventures (
    id                     UUID                        NOT NULL,
    student_id             UUID                        NOT NULL,
    category_id            UUID                        NOT NULL,
    title                  VARCHAR(150)                NOT NULL,
    description            TEXT                        NOT NULL,
    price                  NUMERIC(10, 2)              NOT NULL,
    applied_commission_pct NUMERIC(5, 2)               NOT NULL,
    estimated_net_earnings NUMERIC(10, 2)              NOT NULL,
    status                 VARCHAR(20)                 NOT NULL,
    rejection_reason       TEXT,
    total_sales            INTEGER                     DEFAULT 0,
    average_rating         NUMERIC(3, 2),

    created_by             VARCHAR(64),
    created_at             TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    updated_by             VARCHAR(64),
    updated_at             TIMESTAMP(6) WITH TIME ZONE,
    deleted_by             VARCHAR(64),
    deleted_at             TIMESTAMP(6) WITH TIME ZONE,
    record_status          VARCHAR(20)                 NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT ventures_pkey PRIMARY KEY (id),
    CONSTRAINT fk_ventures_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT ck_ventures_price CHECK (price > 0),
    CONSTRAINT ck_ventures_commission CHECK (applied_commission_pct BETWEEN 0 AND 100),
    CONSTRAINT ck_ventures_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    CONSTRAINT ck_ventures_record_status CHECK (record_status IN ('ACTIVE', 'DELETED'))
);

CREATE INDEX IF NOT EXISTS idx_ventures_status_category ON ventures (status, category_id);
CREATE INDEX IF NOT EXISTS idx_ventures_student ON ventures (student_id);
