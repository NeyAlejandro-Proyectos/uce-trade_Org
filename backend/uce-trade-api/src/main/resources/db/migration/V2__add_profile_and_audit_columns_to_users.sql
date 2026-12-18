-- UT-96 / UT-115: profile fields (Data Model) and audit columns on users.
-- record_status is used instead of status so it never clashes with business status columns
-- such as ventures.status (agreed with the Scrum Master on 2026-12-06).

ALTER TABLE users ADD COLUMN IF NOT EXISTS bio           VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone         VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url    VARCHAR(500);

ALTER TABLE users ADD COLUMN IF NOT EXISTS created_by    VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_by    VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at    TIMESTAMP(6) WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_by    VARCHAR(64);
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at    TIMESTAMP(6) WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS record_status VARCHAR(20);

-- Rows created before this migration were created by the public sign-up.
UPDATE users SET created_by = 'system' WHERE created_by IS NULL;
UPDATE users
SET record_status = CASE WHEN deleted_at IS NULL THEN 'ACTIVE' ELSE 'DELETED' END
WHERE record_status IS NULL;

ALTER TABLE users ALTER COLUMN record_status SET DEFAULT 'ACTIVE';
ALTER TABLE users ALTER COLUMN record_status SET NOT NULL;

ALTER TABLE users DROP CONSTRAINT IF EXISTS ck_users_record_status;
ALTER TABLE users ADD CONSTRAINT ck_users_record_status CHECK (record_status IN ('ACTIVE', 'DELETED'));
