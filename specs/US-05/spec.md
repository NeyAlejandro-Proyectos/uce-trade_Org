# US-05: Create, Edit and Delete Ventures

- **Jira ID:** `UT-26`
- **Epic:** `UT-51` (Users & Ventures)
- **Sprint:** 4
- **Story Points:** 5
- **Requirements Covered:** `FR-05`, `FR-37`
- **Related Subtasks:** `UT-98` (Backend), `UT-99` (Frontend), `UT-139` (UI/UX)
- **Related NFRs:** `NFR-01` (OIDC/JWT auth), `NFR-05` (Audit & soft delete), `NFR-19` (English documentation), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs), `NFR-29` (Frontend state & query conventions)

## User Story
As a **UCE Student**, I want to **create, edit, and delete my own ventures with a transparent commission and net earnings preview**, so that **I can offer my services on UCE Trade**.

## Business Rules
1. Only authenticated users with the `UCE_STUDENT` role can create, update, or delete ventures (`FR-05`).
2. Newly created ventures start in `PENDING` status and are linked to the authenticated student (`studentId`) so they must go through admin review (`US-16` / `UT-37`) before public publication.
3. Students can only edit or delete ventures they own; attempting to modify or delete another user's venture or acting with `UCE_CLIENT` is forbidden (`403`).
4. Required venture fields (`title`, `description`, `categoryId`, `price`) must be present and valid (`price > 0`); invalid payloads return a `400` `ProblemDetail` (`VALIDATION_ERROR`).
5. The create/edit venture form must show a live calculation of **service price**, **current platform commission percentage**, and **estimated net earnings** before submitting (`FR-37`).
6. Deletions follow project soft-delete conventions (`NFR-05`) and preserve audit metadata.

## Acceptance Criteria (Given / When / Then)

### AC1: Create venture with `PENDING` status
- **Given** an authenticated `UCE_STUDENT` submits valid venture data (`title`, `description`, `categoryId`, `price > 0`) via `POST /api/v1/ventures`
- **When** the request succeeds
- **Then** the venture is persisted with status `PENDING` (`201 Created`) and linked to the authenticated student (`studentId`).

### AC2: Live commission and net earnings preview (`FR-37`)
- **Given** a student enters a service price in the create/edit venture form
- **When** the price changes
- **Then** the UI displays the service price, current platform commission percentage, and calculated net earnings before submission.

### AC3: Edit and delete own venture
- **Given** a student owns a venture
- **When** they update it via `PUT /api/v1/ventures/{id}` or delete it via `DELETE /api/v1/ventures/{id}`
- **Then** the change is persisted (`200 OK` / `204 No Content`).

### AC4: Unauthorized or non-owner access (`403`)
- **Given** a user who is not the owner (or has role `UCE_CLIENT` instead of `UCE_STUDENT`)
- **When** they attempt to create, edit, or delete a venture
- **Then** the API returns `403 FORBIDDEN` (`RFC 7807` `ProblemDetail`).

### AC5: Validation error (`400`)
- **Given** required fields are missing or `price <= 0`
- **When** submitting
- **Then** the API returns `400 VALIDATION_ERROR` (`RFC 7807` `ProblemDetail`) and the form displays inline validation messages.

## Edge Cases & Error Handling
- Non-existent venture `id` on `PUT /api/v1/ventures/{id}` or `DELETE /api/v1/ventures/{id}` returns `404` (`ProblemDetail`).
- Missing or invalid JWT returns `401` (`ProblemDetail`).
- Commission rate lookup falls back cleanly if no custom rate is set yet, and reflects updates from `US-21` (`UT-54`).