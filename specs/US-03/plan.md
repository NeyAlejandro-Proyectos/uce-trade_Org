# US-03 — Technical plan

## Design

1. Keep read/query behavior in the `catalog` and `search` modules, respecting their hexagonal boundaries. The documented query routes are `GET /api/v1/catalog/home`, `/api/v1/catalog/ventures`, and `/api/v1/search/suggest`; confirm query parameters and response DTOs against the Postman collection before implementation.
2. Return only published/public venture fields. Apply visibility filtering in the backend query, not only in the React view. Use pagination and stable ordering for catalog results; validate and bound query/filter/page inputs.
3. Build marketplace screens in `mf-marketplace` using `pages`, `hooks`, `api`, `model`, and Atomic Design components. Use TanStack Query for request caching and lifecycle; use Zustand only for shared search/filter UI state. Avoid putting access tokens or user-private data in persistent browser state.
4. Use PostgreSQL as the catalog source of truth and the documented search technology only when configured. Treat Elasticsearch as a search index, not the authority for visibility; indexing must not leak unpublished rows. Do not invent semantic search behavior for this text-search story.
5. Add service-level contract tests and UI tests for catalog, suggestions, detail, no results, visibility, and failures. Measure search latency with a repeatable profile; the repository CI currently states the p95 <200 ms threshold but does not execute a k6 script yet.

## ODD

- **Structured events:** `catalog.home.requested`, `catalog.ventures.requested`, `catalog.detail.requested`, `search.suggest.requested`, and `catalog/search.request.failed`. Include correlation ID, operation, result count bucket, status, duration, and bounded failure category. Do not log raw search text, personal data, or full result payloads.
- **Health:** Require database readiness for catalog queries. If an external search index is configured and required for suggestions, expose its availability/latency through sanitized readiness/dependency telemetry; retain a documented fallback only if one is implemented and tested. Check the public `/actuator/health` contract.
- **Metrics:** `catalog.requests` and `catalog.failures` counters by operation/status; `catalog.request.duration` timer; `search.suggest.requests` and `.failures`; `search.suggest.duration` timer with p50/p95/p99 dashboards; and a result-count distribution. No raw query/category/user IDs as metric labels.
- **Operational checks:** Alert on p95 >200 ms for the agreed measurement window, sustained search errors, and dependency health degradation. Record dataset size, concurrency, warm/cold cache state, and environment with benchmark results.
