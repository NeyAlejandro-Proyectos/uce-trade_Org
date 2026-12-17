# Technical Plan — US-21 (`UT-54`)

## Scope & Alignment
- **Backend (`UT-136`):** Expose student-readable commission retrieval (`GET /api/v1/config/commission`) and admin commission update (`PUT /api/v1/admin/config/commission`), enforce `[0, 100]` validation, persist configuration with audit metadata (`NFR-05`), and expose in OpenAPI (`NFR-27`).
- **Frontend (`UT-137`):** Build the admin commission settings screen to view and update the commission percentage with client-side `[0, 100]` validation and success/error feedback.
- **UI/UX (`UT-138`):** Provide wireframe/layout for the admin commission configuration view.

## Backend Design (`backend/uce-trade-api`)
- **Endpoints:**
  - `GET /api/v1/config/commission` — Returns current active commission (`commissionPct`) readable by students and admins.
  - `PUT /api/v1/admin/config/commission` — Updates `commissionPct` (`0` to `100`), restricted to admin role (`@PreAuthorize` / security rule).
- **Persistence:** Store commission setting in PostgreSQL (Flyway migration) with `updated_at` / audit columns (`NFR-05`).
- **Error Responses:** `400` (`VALIDATION_ERROR`), `401` (`UNAUTHORIZED`), `403` (`FORBIDDEN`) using `ProblemDetail`.

## Frontend Design (`frontend/web-app`)
- Admin settings page/section allowing entry of `commissionPct` (`0`–`100`), displaying current saved value, validating range before submit, and showing confirmation or API error message.

## Verification Plan
- Unit and integration/controller tests covering admin update (`200`), invalid values `< 0` or `> 100` (`400`), and non-admin callers (`403`/`401`).
