# Tasks — US-23 (UT-113)

- [ ] **T-01:** Verify `V3__notify_users_changes.sql` (`UT-110`) publishes `users_changes` events across user create, update, and delete operations.
- [ ] **T-02:** Verify the `n8n` Postgres Trigger workflow (`UT-112`) listens to `users_changes`, runs the automated action, and records successful executions.
- [ ] **T-03:** Confirm primary user operations remain decoupled when `n8n` is stopped/unreachable (`US23-AC3`).
- [ ] **T-04:** Export the `n8n` workflow JSON, sanitize all credentials/secrets, version it in the repository, and document reproduction steps (`US23-AC4`).
- [ ] **T-05:** Verify ODD structured logging rules (no secrets/PII) and `GET /actuator/health` returning `{"status":"UP"}` (`US23-AC5`).