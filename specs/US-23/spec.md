# US-23 — Business process automation with n8n

## User story

As an admin/platform operator, I want at least one automated business workflow running in n8n (e.g., welcome/notification email or alert triggered on user sign-up or user changes), so that key platform processes run automatically without manual intervention.

## Requirements

- **US23-R1 (FR-32):** PostgreSQL publishes user change notifications on channel `users_changes` via database trigger (`V3__notify_users_changes.sql`, `UT-110`) covering user creation, update, and deletion events.
- **US23-R2 (FR-32):** When `n8n` receives an event on `users_changes` via its Postgres Trigger workflow (`UT-112`), it executes the automated action (such as sending a notification/email or audit alert) and records a successful execution in `n8n`.
- **US23-R3 (NFR / Decoupling):** Because notifications are emitted from PostgreSQL (`pg_notify`) and consumed asynchronously by `n8n`, primary user operations in the backend do not depend on `n8n` availability or block on synchronous webhook calls.
- **US23-R4 (Reproducibility & Security):** The exported `n8n` workflow JSON is sanitized (no credentials, API keys, tokens, or secrets), versioned in the repository, and documented with setup/reproduction steps.

## Architecture, deployment, and touchpoints

- **Database trigger (`UT-110`):** `V3__notify_users_changes.sql` in PostgreSQL publishes change events on the `users_changes` channel for user create, update, and delete operations.
- **Workflow runtime (`UT-112`):** `n8n` (`n8nio/n8n:1.82.3` in QA compose) listens to PostgreSQL changes on `users_changes` via the Postgres Trigger node and executes the automated workflow.
- **Observability & Security (`specs/constitution.md`):** Structured logs must exclude secrets, tokens, passwords, and sensitive PII, record event name/correlation ID/outcome, and keep `/actuator/health` returning `{"status":"UP"}`.

## Acceptance criteria

- **US23-AC1 (US23-R1):** Given PostgreSQL has the `V3__notify_users_changes.sql` trigger (`UT-110`) active, when a user is created, updated, or deleted, then a notification payload is published to the `users_changes` channel.
- **US23-AC2 (US23-R2):** Given `n8n` is running and connected to PostgreSQL via the Postgres Trigger workflow (`UT-112`), when an event arrives on `users_changes`, then `n8n` executes the automated workflow action and records a successful execution.
- **US23-AC3 (US23-R3):** Given `n8n` is temporarily stopped or unreachable, when user create/update/delete operations run against PostgreSQL and the backend, then primary user operations still succeed without coupling to `n8n` availability.
- **US23-AC4 (US23-R4):** Given the workflow is exported, when reviewing the repository, then the sanitized `n8n` workflow JSON (without secrets) is versioned in the repo and documented for reproduction.
- **US23-AC5 (Observability & Health):** Given the API, PostgreSQL, and `n8n` run in QA/local environments, when user events occur or `GET /actuator/health` is checked, then outcomes/failures are logged without leaking secrets or PII and `/actuator/health` continues to report `{"status":"UP"}`.