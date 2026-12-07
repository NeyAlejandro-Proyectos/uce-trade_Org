# US-02 — Technical plan

## Design

1. Implement venture behavior inside `backend/uce-trade-api`'s `ventures` module. Place business rules and ownership invariants in `domain/` and `application/`; add MVC endpoints under `adapters/in/web/`; put relational/object-storage integrations under `adapters/out/`.
2. Treat the Postman routes as the proposed external API contract and verify exact request DTOs, response fields, status transitions, pagination, and authorization before implementation. Route all client requests through `backend/api-gateway`.
3. Use Keycloak-derived identity and server-side role/owner checks. Students may mutate only their own ventures; admin moderation is a separate permission/action.
4. Persist listing metadata and image object references, not binary payloads, in PostgreSQL. Reuse the configured image compressor where compatible and enforce server-side type/size checks regardless of client behavior. Do not assume object storage is locally configured unless the environment provides it.
5. Build seller screens in `mf-seller` using the documented MVVM/Atomic Design layout; use TanStack Query for remote data and Zustand for genuinely shared UI state. Marketplace visibility must respect the defined moderation/publication state.
6. Add domain/use-case, API authorization/validation, and seller UI tests. Update Postman only after the actual contract is confirmed. Record schema changes in the migration mechanism adopted by the project; do not rely on production `ddl-auto: update`.

## ODD

- **Structured events:** `ventures.create.started/succeeded/failed`, `ventures.update.succeeded/failed`, `ventures.delete.succeeded/failed`, `ventures.image.upload.succeeded/rejected`, and `ventures.moderation.transitioned`. Include request/trace ID, actor role (not ID/email), operation, outcome, duration, and bounded failure category. Never log listing body, image bytes, credentials, or signed object URLs.
- **Health:** Check `GET /actuator/health` for service readiness. Database readiness is required; report object-storage dependency readiness separately if upload can fail independently of listing CRUD. Keep liveness independent of recoverable optional services.
- **Metrics:** `ventures.write.requests` / `.failures` counters by operation, actor role, and bounded result; `ventures.write.duration` timer; `ventures.image.upload.bytes` distribution summary and `.failures` counter by bounded rejection category. Avoid venture/user IDs as labels.
- **Operational checks:** Alert on sustained listing-write 5xx/latency, storage upload failures, and database health degradation. Tests verify outcome instrumentation for both authorization failures and successful mutations.
