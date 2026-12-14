# SDD Prompts — US-21 (`UT-54`)

## Prompt 1: Backend Admin Commission Endpoints (`UT-136`)
> Implement platform commission retrieval and update endpoints in `backend/uce-trade-api` (`FR-38`) restricted to admin users. Validate that the percentage is between `0` and `100` (returning `400 VALIDATION_ERROR` `ProblemDetail` otherwise), return `403 FORBIDDEN` for non-admin authenticated users, persist changes in PostgreSQL with audit columns (`NFR-05`), and write unit/controller tests.

## Prompt 2: Frontend Admin Commission Screen (`UT-137`)
> Build the admin commission settings screen in the frontend web app according to `specs/US-21/spec.md` (`FR-38`). Load the current commission percentage, validate input is within `0`–`100`, submit updates to the backend API, and display clear success and validation error states.
