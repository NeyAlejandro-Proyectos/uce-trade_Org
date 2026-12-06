-- UT-110 (US-23, FR-32): tell n8n when a user is created, updated or soft-deleted.
--
-- The trigger publishes a JSON message on the PostgreSQL channel "users_changes".
-- n8n listens to it with the "Postgres Trigger" node (mode: Listen to channel) and emails
-- the admin (UT-112).
--
-- Message:
-- {
--   "operation": "INSERT" | "UPDATE" | "SOFT_DELETE" | "RESTORE" | "DELETE",
--   "userId": "<uuid>",
--   "changedBy": "<Keycloak subject of the caller, or system>",
--   "changedAt": "<ISO-8601 timestamp>",
--   "changedColumns": ["full_name", "phone", ...],
--   "oldRow": { ... } | null,
--   "newRow": { ... } | null
-- }
--
-- keycloak_id is never sent, and the users table has no passwords (they live in Keycloak).
-- Audit actors (created_by, updated_by, deleted_by, changedBy) are sent as the user's email;
-- a value that is a Keycloak ID is translated to the email of that user.
-- Updates that only touch updated_at / updated_by are not published.

CREATE OR REPLACE FUNCTION users_audit_actor(actor TEXT) RETURNS TEXT
    LANGUAGE sql
    STABLE
AS
$$
SELECT CASE
           WHEN actor IS NULL THEN NULL
           ELSE COALESCE((SELECT u.email FROM users u WHERE u.keycloak_id = actor LIMIT 1), actor)
           END;
$$;

CREATE OR REPLACE FUNCTION users_row_for_notification(user_row JSONB) RETURNS JSONB
    LANGUAGE plpgsql
    STABLE
AS
$$
DECLARE
    cleaned JSONB := user_row - 'keycloak_id';
    actor   TEXT;
BEGIN
    IF cleaned IS NULL THEN
        RETURN NULL;
    END IF;
    FOREACH actor IN ARRAY ARRAY ['created_by', 'updated_by', 'deleted_by']
        LOOP
            IF cleaned ->> actor IS NOT NULL THEN
                cleaned := jsonb_set(cleaned, ARRAY [actor], to_jsonb(users_audit_actor(cleaned ->> actor)));
            END IF;
        END LOOP;
    RETURN cleaned;
END;
$$;

CREATE OR REPLACE FUNCTION notify_users_change() RETURNS trigger
    LANGUAGE plpgsql
AS
$$
DECLARE
    ignored_columns CONSTANT TEXT[] := ARRAY ['updated_at', 'updated_by'];
    old_row         JSONB;
    new_row         JSONB;
    changed_columns TEXT[];
    operation_name  TEXT;
    changed_by      TEXT;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        old_row := users_row_for_notification(to_jsonb(OLD));
    END IF;
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        new_row := users_row_for_notification(to_jsonb(NEW));
    END IF;

    IF TG_OP = 'INSERT' THEN
        operation_name := 'INSERT';
        changed_by := COALESCE(NEW.created_by, 'system');
        SELECT COALESCE(array_agg(key ORDER BY key), ARRAY []::TEXT[])
        INTO changed_columns
        FROM jsonb_object_keys(new_row) AS key;
    ELSIF TG_OP = 'UPDATE' THEN
        SELECT COALESCE(array_agg(key ORDER BY key), ARRAY []::TEXT[])
        INTO changed_columns
        FROM jsonb_object_keys(new_row) AS key
        WHERE key <> ALL (ignored_columns)
          AND new_row -> key IS DISTINCT FROM old_row -> key;

        IF cardinality(changed_columns) = 0 THEN
            RETURN NULL;
        END IF;

        IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
            operation_name := 'SOFT_DELETE';
            changed_by := COALESCE(NEW.deleted_by, NEW.updated_by, 'system');
        ELSIF OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN
            operation_name := 'RESTORE';
            changed_by := COALESCE(NEW.updated_by, 'system');
        ELSE
            operation_name := 'UPDATE';
            changed_by := COALESCE(NEW.updated_by, 'system');
        END IF;
    ELSE
        operation_name := 'DELETE';
        changed_by := 'system';
        changed_columns := ARRAY []::TEXT[];
    END IF;

    PERFORM pg_notify(
            'users_changes',
            jsonb_build_object(
                    'operation', operation_name,
                    'userId', COALESCE(NEW.id, OLD.id),
                    'changedBy', users_audit_actor(changed_by),
                    'changedAt', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
                    'changedColumns', to_jsonb(changed_columns),
                    'oldRow', old_row,
                    'newRow', new_row
            )::TEXT
            );
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_users_notify_change ON users;

CREATE TRIGGER trg_users_notify_change
    AFTER INSERT OR UPDATE OR DELETE
    ON users
    FOR EACH ROW
EXECUTE FUNCTION notify_users_change();
