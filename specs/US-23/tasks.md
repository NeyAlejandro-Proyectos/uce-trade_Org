# Tasks — US-23 (UT-113)

- [ ] **T-01:** Confirm the target trigger events (`US-01`/`US-02` user sign-up and/or `US-05` `PENDING` venture creation), payload schema, and environment variables (`N8N_WEBHOOK_URL`, timeout, optional shared header) across `deploy/` and `backend/uce-trade-api`.
- [ ] **T-02:** Add the outbound workflow/webhook port and asynchronous adapter in `backend/uce-trade-api` so primary registration/venture flows do not block on `n8n`.
- [ ] **T-03:** Ensure unreachable or failing `n8n` calls are caught, logged without secrets/PII, and do not fail the primary HTTP operation (`US23-AC3`).
- [ ] **T-04:** Build and test the `n8n` workflow (e.g., notification email / audit alert) and verify successful execution records in `n8n` (`US23-AC2`).
- [ ] **T-05:** Export the `n8n` workflow JSON, sanitize all credentials/secrets, version it in the repository, and document reproduction steps (`US23-AC4`).
- [ ] **T-06:** Add unit and integration tests covering async dispatch, resilient fallback when `n8n` is down, and `/actuator/health` smoke verification (`US23-AC5`).
