# Prompts & Spec Log — US-23 (UT-113)

- **Context:** Jira story `US-23` (`FR-32`, 5 Story Points) under specification ticket `UT-113` on branch `docs/ut-113-sdd-odd-specs`, aligned with `specs/constitution.md` and the `test` implementation (`UT-110` `V3__notify_users_changes.sql` + `UT-112` `n8n` Postgres Trigger on `users_changes`).
- **Key decisions captured:**
  - Documented PostgreSQL `users_changes` trigger (`V3__notify_users_changes.sql`, `UT-110`) and `n8n` Postgres Trigger (`UT-112`) for user create, update, and delete events rather than a Spring Boot outbound webhook or `US-05` `PENDING` ventures.
  - Preserved decoupled behavior when `n8n` is unavailable and sanitized workflow JSON versioning.
  - Saved specification files in UTF-8 without BOM to match repository conventions.