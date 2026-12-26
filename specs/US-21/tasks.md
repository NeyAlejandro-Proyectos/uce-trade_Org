# Tasks — US-21 (`UT-54`)

- [ ] **T-21.1 (`UT-138` — UI/UX):** Create admin commission settings wireframe/design spec.
- [ ] **T-21.2 (`UT-136` — Backend):** Create Flyway migration and entity/repository for platform commission configuration with audit columns (`NFR-05`).
- [ ] **T-21.3 (`UT-136` — Backend):** Implement `GET` and `PUT` commission endpoints restricted to admin role with `[0, 100]` validation (`400` on out-of-range, `403` on non-admin) and OpenAPI docs (`NFR-27`).
- [ ] **T-21.4 (`UT-137` — Frontend):** Build the admin commission settings screen with validation and API integration.
- [ ] **T-21.5 (`UT-136` & `UT-137`):** Add automated tests and verify integration with `US-05` commission preview.
