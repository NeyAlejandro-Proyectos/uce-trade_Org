# UCE Trade Engineering Constitution

This document sets the shared engineering baseline for specifications and implementation in this repository. Story plans must add their own concrete acceptance criteria and observability signals without contradicting these conventions.

## Repository and architecture

- **Monorepo:** The repository root contains the npm workspaces and Turborepo configuration. `package.json` and `turbo.json` coordinate frontend build, lint, test, and development tasks.
- **Backend API:** `backend/uce-trade-api/` is a Java 21 / Spring Boot 3.4 modular monolith. Domain modules live in `ec.edu.uce.trade`; each module is organized as `domain/`, `application/`, and `adapters/`. Keep business rules in framework-independent domain code, orchestrate use cases through application ports, and implement I/O in adapters. REST MVC controllers belong under `adapters/in/web/`; persistence and external integrations belong under `adapters/out/`. The service also documents GraphQL at `/graphql` and WebSocket/STOMP at `/ws`.
- **API gateway:** `infra/api-gateway/` is implemented with **Nginx** (not Spring Cloud Gateway with Redis) as the client entry point behind Cloudflare (`ucetrade.me`) for API routing, CORS, token forwarding, and load balancing across API replicas. The deployment stack routes traffic through the gateway.
- **Frontend:** `frontend/landing/` is the Astro/Contentful informational landing site. `frontend/web-app/` contains the React 19/Vite PWA Module Federation shell and `mf-marketplace`, `mf-chat`, `mf-seller`, and `mf-admin`. The shell owns top-level routing and OIDC. Each app follows MVVM (`pages`/`components`, `hooks`, `api`/`model`) and Atomic Design. Use TanStack Query for remote/server state and Zustand for shared client/UI state where needed; existing screens may use local React state when scope is local.
- **Identity:** `infra/keycloak/realm-export.json` defines realm `uce-trade` and roles `UCE_ADMIN`, `UCE_STUDENT`, and `UCE_CLIENT`. The identity module integrates with Keycloak; never treat client-side role checks as authorization.
- **Deployment:** `deploy/` provides Docker Compose stacks for QA and production, with Cloudflare (`ucetrade.me`) as the public TLS/WAF edge and the Nginx API gateway (`infra/api-gateway/`) as the reverse proxy and load balancer (replacing Caddy). `infra/` provides `api-gateway/` and local PostgreSQL/pgvector, MongoDB, Redis, RabbitMQ, and Keycloak dependencies.
- **API verification:** `postman/` contains the API collection and QA/production environments. Keep collection examples, documented request/response behavior, and implemented endpoints aligned.
- **Automation:** `.github/workflows/ci.yml` runs monorepo tasks, Maven tests, Compose validation, and named functional/E2E/load/security verification stages. `.github/workflows/cd.yml` deploys `test` to QA and `main` to production, then probes `/actuator/health` and `/`.

## Engineering and API contracts

1. Use the existing Java 21/Spring Boot and TypeScript/React/Astro stacks. Keep changes in their owning module or microfrontend and avoid coupling domain modules through adapter internals.
2. REST APIs use `/api/v1/...`, JSON request/response bodies, explicit HTTP status codes, and documented validation and authorization behavior. Registration demonstrates RFC 7807 `application/problem+json` errors (`400` validation and `409` duplicate email). Document new API behavior in the OpenAPI annotations where applicable and update the Postman collection.
3. Use request validation at the web boundary and enforce business invariants in domain/application code. Use stable DTOs rather than exposing persistence entities.
4. The frontend separates views, hooks/view-models, and API/model code. Handle loading, empty, success, validation, authorization, and service-failure states explicitly. Keep server state in TanStack Query; use Zustand only for shared client/UI state.
5. Add focused unit tests for domain/use-case behavior and component tests for user-facing behavior. Add API integration/contract coverage for authorization, validation, status codes, and error shapes. Use the existing `mvn test` and root `npm run build`, `npm run lint`, and `npm run test` commands as appropriate.

## Security

- Keycloak/OIDC is the identity authority. Validate tokens server-side and enforce `UCE_ADMIN`, `UCE_STUDENT`, or `UCE_CLIENT` permissions at the API boundary and use-case boundary as appropriate.
- Keep secrets in environment/deployment secret configuration; never commit them or emit passwords, access tokens, authorization headers, or sensitive personal data in logs, examples, or telemetry.
- Validate and normalize untrusted input; return only the minimum data a caller is authorized to see. Use TLS at deployed public boundaries (Cloudflare) and retain gateway CORS and token-forwarding controls.
- Keep actuator information minimal. `/actuator/health` is the documented external smoke/readiness endpoint; do not expose sensitive management endpoints publicly.

## Data and migrations

- PostgreSQL 16 with pgvector is the primary relational store; MongoDB, Redis, and RabbitMQ serve the specialized use cases documented in the root README. Select a store according to the owning module and keep cross-store consistency explicit.
- The current API configuration uses JPA with `open-in-view: false` and `ddl-auto` defaulting to `update`; no Flyway/Liquibase migration tool or migration scripts were found. This is current repository state, not a production migration standard.
- Schema changes must be reviewed, backward-compatible where possible, and covered by tests. Before relying on schema changes in QA/production, add and adopt an ordered, version-controlled migration mechanism (for example Flyway) and disable automatic production schema mutation. Never silently claim a migration has run when it has not.
- Use transactions for relational invariants and never store credentials in application tables when Keycloak owns identity credentials.

## Git, pull requests, and releases

- Feature/documentation branches are Jira-linked and merged by pull request; for this work and the current CI/CD configuration, target **`test`** for QA integration. Production releases flow from protected `main`.
- The root README and PR template still mention `develop`, whereas current workflows deploy `test` and run PR checks against `test`/`main`. Treat `test` and `main` as the operational targets unless maintainers reconcile that older documentation.
- Use the repository PR template, include the Jira key in the title/commit subject using `<type>(UT-###): <imperative summary>`, obtain peer review, and pass applicable CI checks before merge. Do not push directly to protected release branches.
- Create annotated Git release tags as `vMAJOR.MINOR.PATCH` on the approved production commit, and keep the release notes tied to that tag. Current CD is branch-triggered, not Git-tag-triggered: it publishes `qa-<short-sha>` / `prod-<short-sha>` and `qa-latest` / `prod-latest` container tags. A Git release tag does not itself deploy.

## Observability-Driven Development baseline

- Emit structured, machine-readable logs with timestamp, severity, service/module, environment, event name, trace/request correlation ID, and outcome. Include safe identifiers and error category when useful; exclude credentials, tokens, passwords, and unnecessary PII. Log state transitions and failures, not every successful low-value operation.
- Keep `GET /actuator/health` available and verify its `200` response with `{"status":"UP"}` in local/QA/production smoke checks. Configure readiness checks for dependencies that are required for the service to fulfill its traffic contract; do not make liveness depend on optional integrations. Keep public health output sanitized.
- The current application exposes actuator `health,info`; no metrics endpoint or structured logging configuration was found. Treat the following as ODD acceptance targets, not already deployed instrumentation. Add bounded-cardinality Micrometer metrics and dashboards/alerts through the existing observability stack (Sentry for exceptions/performance, Site24x7 for external uptime), without user IDs, emails, venture IDs, or raw query text as metric labels.
- Minimum operational signals: request rate, error rate and latency by route/status; JVM heap/GC and process health; database connection/query health; dependency availability/latency; and story-specific business outcome/failure counters. Alert on sustained health-check failure, elevated server errors, and latency/error-budget regressions. Use the CI/CD `/actuator/health` smoke test as a deployment gate.
