# SDD Prompts — US-05 (`UT-26`)

## Prompt 1: Backend Venture CRUD & Ownership Enforcement (`UT-98`)
> Implement `POST /api/v1/ventures`, `PUT /api/v1/ventures/{id}`, and `DELETE /api/v1/ventures/{id}` in `backend/uce-trade-api` following hexagonal/clean architecture and existing `ProblemDetail` conventions. Ensure only `UCE_STUDENT` users can create ventures with initial status `PENDING`, enforce ownership checks returning `403 FORBIDDEN` for non-owners or `UCE_CLIENT`, validate `price > 0` and required fields (`400 VALIDATION_ERROR`), apply soft delete (`NFR-05`), and add automated tests.

## Prompt 2: Frontend Venture Form & Commission Preview (`UT-99`)
> Implement the create/edit venture UI and delete action in the frontend following `specs/US-05/spec.md` and `FR-37`. Display live service price, current platform commission percentage, and calculated net earnings as the user types the price, show inline validation errors for missing fields or `price <= 0`, and connect to the `/api/v1/ventures` endpoints.
