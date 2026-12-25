# Tasks — US-05 (`UT-26`)

- [ ] **T-05.1 (`UT-139` — UI/UX):** Finalize screen layout for student ventures list, create/edit form with commission & net earnings preview (`FR-37`), and delete confirmation modal/dialog.
- [ ] **T-05.2 (`UT-98` — Backend):** Add/verify database migration (Flyway) for ventures table with `status` (`PENDING` default) and audit/soft-delete columns (`NFR-05`).
- [ ] **T-05.3 (`UT-98` — Backend):** Implement `POST /api/v1/ventures`, `PUT /api/v1/ventures/{id}`, and `DELETE /api/v1/ventures/{id}` with `UCE_STUDENT` authorization and owner verification (`403` when unauthorized).
- [ ] **T-05.4 (`UT-98` — Backend):** Enforce request validation (`title`, `description`, `category`, `price > 0` -> `400 VALIDATION_ERROR` `ProblemDetail`) and document endpoints in OpenAPI (`NFR-27`).
- [ ] **T-05.5 (`UT-99` — Frontend):** Build create/edit venture form with live commission percentage and net earnings preview (`FR-37`) plus inline validation messages.
- [ ] **T-05.6 (`UT-99` — Frontend):** Wire create, edit, and delete actions to the backend API and verify end-to-end flow and tests.
