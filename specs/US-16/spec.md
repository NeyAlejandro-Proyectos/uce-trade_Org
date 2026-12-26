# US-16: Approve or Reject Pending Ventures

- **Jira ID:** `UT-37`
- **Epic:** `UT-51` (Users & Ventures)
- **Sprint:** 4
- **Story Points:** 5
- **Requirements Covered:** `FR-06`, `FR-07`
- **Related Subtasks:** `UT-140` (Backend), `UT-141` (Frontend), `UT-142` (UI/UX)
- **Related NFRs:** `NFR-01` (OIDC/JWT auth & roles), `NFR-05` (Audit & soft delete), `NFR-19` (English documentation), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs)

## User Story
As an **admin**, I want to **approve or reject pending ventures**, so that **only valid ventures are published**.

## Business Rules
1. Only authenticated users with the Admin role (`UCE Admin` / admin authority) can list pending ventures and approve or reject them (`FR-06`, `FR-07`).
2. Non-admin users (`UCE_STUDENT`, `UCE_CLIENT`, or unauthenticated callers) cannot access admin moderation endpoints (`403` / `401` `ProblemDetail`).
3. Approving a `PENDING` venture transitions its status to `APPROVED` so it can be published/visible to buyers (`FR-06`).
4. Rejecting a `PENDING` venture transitions its status to `REJECTED` (recording an optional rejection reason if provided) so invalid ventures are not published (`FR-07`).
5. Moderation actions record audit metadata (who moderated and when, per `NFR-05`).

## Acceptance Criteria (Given / When / Then)

### AC1: List pending ventures for admin review
- **Given** an authenticated admin requests pending ventures
- **When** the request succeeds
- **Then** the API returns the list of ventures with status `PENDING` (`200 OK`).

### AC2: Approve a pending venture (`FR-06`)
- **Given** an authenticated admin approves a venture in `PENDING` status (via `PATCH /api/v1/admin/ventures/{id}/status`)
- **When** the approve action succeeds
- **Then** the venture status changes to `APPROVED` (`200 OK`), audit fields are updated, and the venture is eligible for public listing.

### AC3: Reject a pending venture (`FR-07`)
- **Given** an authenticated admin rejects a venture in `PENDING` status (via `PATCH /api/v1/admin/ventures/{id}/status`)
- **When** the reject action succeeds
- **Then** the venture status changes to `REJECTED` (`200 OK`) with any provided rejection reason recorded, and it is not published as approved.

### AC4: Non-admin access denied
- **Given** a non-admin user (`UCE_STUDENT` or `UCE_CLIENT`) or unauthenticated request
- **When** attempting to list pending ventures or approve/reject a venture
- **Then** the API returns `403 FORBIDDEN` or `401 UNAUTHORIZED` (`ProblemDetail`).

### AC5: Venture not found or invalid state transition
- **Given** a venture ID does not exist or cannot transition from its current state
- **When** moderation is requested
- **Then** the API returns `404 NOT_FOUND` or `400` / `409` `ProblemDetail` with a clear error code.

## Edge Cases & Error Handling
- Empty pending queue returns `200 OK` with an empty list `[]`.
- Concurrent or duplicate approval/rejection attempts are handled safely without corrupting state.