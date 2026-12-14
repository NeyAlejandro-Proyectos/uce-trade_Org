# Technical Plan — US-05 (`UT-26`)

## Scope & Alignment
- **Backend (`UT-98`):** Implement venture CRUD endpoints, ownership & role enforcement (`UCE_STUDENT`), commission calculation service, Flyway migration (if needed), soft delete (`NFR-05`), and OpenAPI annotations (`NFR-27`).
- **Frontend (`UT-99`):** Implement student venture list, create/edit form with live commission/net earnings calculator (`FR-37`), inline validation, and delete confirmation flow.
- **UI/UX (`UT-139`):** Provide wireframes/layout specs for student venture management screens, commission preview, and delete confirmation.

## Backend Design (`backend/uce-trade-api`)
- **Endpoints (under `/api/v1/ventures`):**
  - `POST /api/v1/ventures` — Create venture (`201 Created`), sets status `PENDING` and owner from authenticated principal.
  - `PUT /api/v1/ventures/{id}` — Update owned venture (`200 OK`).
  - `DELETE /api/v1/ventures/{id}` — Soft-delete owned venture (`204 No Content` / `200 OK`).
  - `GET /api/v1/ventures/mine` (or filtered list for owner) — Retrieve ventures belonging to the authenticated student.
- **Domain & Application Layer:**
  - `Venture` aggregate/entity with `id`, `ownerId`, `title`, `description`, `category`, `price`, `status` (`PENDING`, `APPROVED`, `REJECTED`), plus audit & soft-delete fields (`NFR-05`).
  - Commission preview/calculation helper using the active platform commission rate (`US-21` / `FR-38`).
- **Error Responses:** `400` (`VALIDATION_ERROR`), `401` (`UNAUTHORIZED`), `403` (`FORBIDDEN`), `404` (`NOT_FOUND`) formatted as `ProblemDetail` (`RFC 7807`).

## Frontend Design (`frontend/web-app`)
- **Form & Preview (`FR-37`):** Reactive form with field validation (`title`, `description`, `category`, `price > 0`) and real-time calculation:
  - `commissionAmount = price * (commissionRate / 100)`
  - `netEarnings = price - commissionAmount`
- **State & API:** Integrate with authenticated session/token and API client hooks; display inline field errors on `400` responses and toast/alert banners on `403`/`404`/`500`.

## Verification Plan
- Unit & controller/service tests for create (`PENDING`), update, delete, ownership check (`403`), and validation (`400`).
- Frontend tests/manual verification in QA and local environment.
