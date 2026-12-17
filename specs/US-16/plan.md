# Technical Plan — US-16 (`UT-37`)

## Scope & Alignment
- **Backend (`UT-140`):** Implement endpoints to list `PENDING` ventures and approve (`APPROVED`) or reject (`REJECTED`) ventures with admin role enforcement, state transition validation, audit metadata (`NFR-05`), and OpenAPI documentation (`NFR-27`).
- **Frontend (`UT-141`):** Build the admin review screen showing pending ventures with Approve and Reject actions (including optional/required rejection reason input) and real-time list refresh.
- **UI/UX (`UT-142`):** Provide wireframe/layout for the admin pending-ventures review screen.

## Backend Design (`backend/uce-trade-api`)
- **Endpoints:**
  - `GET /api/v1/admin/ventures/pending` — Lists ventures currently in `PENDING` status (admin only).
  - `POST /api/v1/admin/ventures/{id}/approve` (or `PATCH`) — Transitions venture to `APPROVED` (`200 OK`).
  - `POST /api/v1/admin/ventures/{id}/reject` (or `PATCH`) — Transitions venture to `REJECTED` with optional/validated `reason` (`200 OK`).
- **Domain & Persistence:** Enforce valid status transitions (`PENDING -> APPROVED` or `PENDING -> REJECTED`) and persist moderation/audit timestamps (`NFR-05`).
- **Error Responses:** `400` (`VALIDATION_ERROR`), `401` (`UNAUTHORIZED`), `403` (`FORBIDDEN`), `404` (`NOT_FOUND`) / `409` (`CONFLICT`) as `ProblemDetail`.

## Frontend Design (`frontend/web-app`)
- Admin moderation view displaying pending venture details (title, description, category, price, submitter) with **Approve** and **Reject** controls, feedback notifications, and list updates after action.

## Verification Plan
- Unit and controller tests for listing pending ventures, approving (`APPROVED`), rejecting (`REJECTED`), non-admin denial (`403`/`401`), and missing/invalid venture IDs (`404`/`400`).
