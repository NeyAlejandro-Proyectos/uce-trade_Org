# US-03 — Implementation tasks

- [ ] Check the catalog/search module contents and Postman request definitions; confirm exact query, filtering, pagination, response, and visibility contract.
- [ ] Implement catalog home, paginated published listings, public venture detail, and text suggestions in the owning query modules and outbound adapters.
- [ ] Apply publication/visibility constraints at the query boundary and ensure index data cannot expose unpublished/private fields.
- [ ] Implement responsive marketplace browse/search/detail states following the `mf-marketplace` MVVM/Atomic Design conventions.
- [ ] Use TanStack Query for remote data and debounced/bounded query input; manage only shared UI state in Zustand if needed.
- [ ] Add backend contract tests for empty/success/error responses, query validation, pagination, and unpublished/private data exclusion.
- [ ] Add UI tests for loading, results, suggestions, detail, empty results, network failure, and navigation from suggestion to result.
- [ ] Add request/failure/latency metrics and structured safe events; check `/actuator/health` and required datastore/search dependency readiness.
- [ ] Run and record the reproducible search benchmark; verify p95 <200 ms at the agreed workload and document the load profile.
- [ ] Update Postman/API documentation and execute relevant Maven, frontend, CI, and Compose checks.
