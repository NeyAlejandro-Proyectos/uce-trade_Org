# Tasks — US-08 (`UT-29`)

- [ ] **T-08.1 (Architect):** Confirm PostgreSQL as the search engine for Sprint 6 and record the decision in Confluence.
- [ ] **T-08.2 (Back-end):** Add the `q` and `categoryId` filters to `GET /api/v1/catalog/ventures`, with escaped special characters.
- [ ] **T-08.3 (Back-end):** Implement `GET /api/v1/search/suggest` in the `search` module with the order, the limit of 5 and `400 VALIDATION_ERROR`.
- [ ] **T-08.4 (Back-end):** Add unit, controller and persistence tests for AC1, AC3 and AC7, and document the endpoints in OpenAPI (`NFR-27`) and Postman.
- [ ] **T-08.5 (Back-end):** Add the k6 scenario for AC2 with 1,000 approved ventures; add the `pg_trgm` index only if the threshold fails.
- [ ] **T-08.6 (Front-end):** Create `hooks/useVentureSuggestions.ts` with the 300 ms debounce, the 2-character minimum, cancellation and `429` handling.
- [ ] **T-08.7 (Front-end):** Build `VentureSearchBar` with keyboard and screen reader support.
- [ ] **T-08.8 (Front-end):** Add the category filter, the URL parameters, the return to the first page and the "Clear filters" action to `/explorer`.
- [ ] **T-08.9 (Front-end):** Add component tests and the Playwright flow for search and filters.
- [ ] **T-08.10 (QA):** Verify AC1–AC8 on QA and run a Lighthouse accessibility check of `/explorer`.
