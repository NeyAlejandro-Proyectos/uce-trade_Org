# US-23 — Business process automation with n8n

## User story

As an admin/platform operator, I want at least one automated business workflow running in n8n (e.g., welcome/notification email or alert triggered on user sign-up or new venture creation), so that key platform processes run automatically without manual intervention.

## Requirements

- **US23-R1 (FR-32):** When n8n is deployed and reachable from the backend environment and a configured platform event occurs (such as new user registration in US-01/US-02 or a new `PENDING` venture in US-05), the Spring Boot backend sends an asynchronous webhook payload to n8n without blocking the main HTTP response.
- **US23-R2 (FR-32):** When n8n receives a valid webhook payload and executes the workflow, it performs the automated action (such as sending a formatted email/notification or logging the audit event) and records a successful execution in n8n.
- **US23-R3 (NFR / Resilience):** When the n8n service is temporarily unreachable or returns an error when a backend event runs, the primary user flow (registration or venture creation) still succeeds gracefully and logs the webhook failure without exposing internal errors to the caller.
- **US23-R4 (Reproducibility & Security):** The exported n8n workflow JSON is sanitized (no credentials, API keys, tokens, or secrets), versioned in the repository, and documented with setup/reproduction steps.

## Architecture, deployment, and touchpoints

- **Workflow runtime (`n8n`):** Deployed alongside the application stack (`deploy/` Docker Compose stacks and `infra/` local dependencies; `n8nio/n8n:1.82.3` in QA compose), receiving webhook payloads from the backend over the internal/configured network.
- **Backend integration (`backend/uce-trade-api/`):** Follows hexagonal/clean module structure (`domain/`, `application/`, `adapters/out/`, `adapters/in/web/`). Outbound notification/webhook delivery should live behind an application port and outbound adapter using non-blocking/async execution so primary transactions (user registration or venture creation) are not coupled to n8n latency or availability.
- **Observability & Security (`specs/constitution.md`):** Structured logs must exclude secrets, tokens, passwords, and sensitive PII, record event name/correlation ID/outcome, and keep `/actuator/health` returning `{"status":"UP"}` without letting optional n8n availability break liveness.

## Acceptance criteria

- **US23-AC1 (US23-R1):** Given n8n is deployed and reachable from the backend environment, when a configured platform event occurs (e.g., new user registration in US-01/US-02 or new `PENDING` venture in US-05), then the Spring Boot backend sends an asynchronous webhook payload to n8n without blocking the main HTTP response.
- **US23-AC2 (US23-R2):** Given n8n receives a valid webhook payload, when the workflow executes, then it performs the automated action (e.g., sends a formatted email/notification or logs the audit event) and records a successful execution in n8n.
- **US23-AC3 (US23-R3):** Given the n8n service is temporarily unreachable, when the backend event runs, then the primary user flow (registration/venture creation) still succeeds gracefully and logs the webhook failure.
- **US23-AC4 (US23-R4):** Given the workflow is exported, when reviewing the repository, then the sanitized n8n workflow JSON (without secrets) is versioned in the repo and documented for reproduction.
- **US23-AC5 (Observability & Health):** Given the API and n8n run in QA/local environments, when events are emitted or `GET /actuator/health` is checked, then webhook outcomes/failures are logged cleanly without leaking secrets or PII and `/actuator/health` continues to report `{"status":"UP"}`.
