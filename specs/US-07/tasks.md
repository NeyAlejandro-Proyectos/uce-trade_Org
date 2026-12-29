# Tasks — US-07 (`UT-28`)

- [ ] **T-07.1 (Back-end):** Add the Flyway migration for `categories` with the six seeded categories, the reassignment of unknown categories and the foreign key from `ventures`.
- [ ] **T-07.2 (Back-end):** Implement `GET /api/v1/categories` in the `catalog` module (domain, use case, port, adapter and controller).
- [ ] **T-07.3 (Back-end):** Implement `GET /api/v1/catalog/ventures` with only `APPROVED` ventures, pagination, stable order and `400 VALIDATION_ERROR` for invalid parameters.
- [ ] **T-07.4 (Back-end):** Add unit, controller and persistence tests for AC1, AC2, AC5, AC6 and AC7, and document both endpoints in OpenAPI (`NFR-27`) and Postman.
- [ ] **T-07.5 (Front-end):** Create `model/catalog.ts`, `api/catalogApi.ts` and `hooks/useCatalog.ts`.
- [ ] **T-07.6 (Front-end):** Build `VentureCard` and `VentureGrid` with the image placeholder and the "No ratings yet" text.
- [ ] **T-07.7 (Front-end):** Build the public `/explorer` page with pagination in the URL and the loading, empty and error states.
- [ ] **T-07.8 (Front-end):** Load the categories of the venture form from `GET /api/v1/categories`.
- [ ] **T-07.9 (QA):** Verify AC1–AC7 on QA with ventures approved through `US-16`, and run a Lighthouse accessibility check of `/explorer`.
