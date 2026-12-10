# Implementation Plan — US-23 (UT-113)

## Objective

Align the SDD/ODD specification for **US-23** (`FR-32`, 5 Story Points) with the implementation already in `test`: PostgreSQL change notifications on `users_changes` (`V3__notify_users_changes.sql`, `UT-110`) consumed by an `n8n` Postgres Trigger workflow (`UT-112`), plus sanitized workflow versioning and ODD observability.

## Technical approach

1. **PostgreSQL `users_changes` trigger (`UT-110`):** Maintain `V3__notify_users_changes.sql` emitting notifications on `users_changes` for user creation, update, and deletion events without coupling primary transactions to external HTTP webhooks.
2. **`n8n` Postgres Trigger automation (`UT-112`):** Configure and verify the `n8n` workflow listening on `users_changes` via Postgres Trigger to perform the automated notification/action and log executions.
3. **Versioned workflow & docs:** Store the sanitized exported workflow JSON in the repository without embedded credentials/secrets and document import and reproduction steps.

## Observability signals (ODD)

- **Structured logs:** Log workflow processing outcomes and failures with event name, correlation/trace ID, and outcome (`success` / `failed`), excluding credentials, tokens, passwords, and raw PII.
- **Metrics & alerts:** Track bounded-cardinality counters/timers for workflow executions and errors without user IDs or emails as labels, while keeping `/actuator/health` reporting `{"status":"UP"}`.