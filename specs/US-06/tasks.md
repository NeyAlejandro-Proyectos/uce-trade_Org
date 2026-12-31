# Tasks — US-06 (`UT-27`)

- [ ] **T-06.1 (Back-end):** Add `findFeatured(limit)` to `CatalogQueryPort` with the ranking by sales, rating and creation date.
- [ ] **T-06.2 (Back-end):** Implement `GET /api/v1/catalog/home` with all categories and up to 8 featured ventures.
- [ ] **T-06.3 (Back-end):** Add unit and controller tests for AC2, AC3, AC4 and AC7, and document the endpoint in OpenAPI (`NFR-27`), Postman and the API Specification.
- [ ] **T-06.4 (Front-end):** Create `hooks/useCatalogHome.ts` and the API function for `GET /api/v1/catalog/home`.
- [ ] **T-06.5 (Front-end):** Build `CategoryGrid` and `MarketplaceHomePage` with loading, empty and error states, reusing `VentureGrid`.
- [ ] **T-06.6 (Front-end):** Make `/home` public and update the default route for visitors, keeping the student and admin dashboards unchanged.
- [ ] **T-06.7 (Front-end):** Update `AppNavBar` with the "Home", "Explorer" and "Log in" actions and the user menu, on top of PR #91.
- [ ] **T-06.8 (Front-end):** Update the component and E2E tests affected by the new `/home` content.
- [ ] **T-06.9 (QA):** Verify AC1–AC7 on QA and run a Lighthouse accessibility check of `/home`.
