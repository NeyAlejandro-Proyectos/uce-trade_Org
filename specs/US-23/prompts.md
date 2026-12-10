# Prompts & Spec Log — US-23 (UT-113)

- **Context:** Jira story `US-23` (`FR-32`, 5 Story Points) under specification ticket `UT-113` on branch `docs/ut-113-sdd-odd-specs`, aligned with `specs/constitution.md`.
- **Key decisions captured:**
  - Asynchronous webhook dispatch from Spring Boot (`backend/uce-trade-api`) triggered on domain/application events (such as `US-01`/`US-02` registration or `US-05` `PENDING` venture creation) without blocking the caller.
  - Fault-tolerant handling when `n8n` is unreachable so primary registration/venture flows succeed and log failures safely.
  - Sanitized `n8n` workflow JSON versioned in the repository with reproduction documentation and ODD logging/health standards.
