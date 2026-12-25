# US-21: Configure Platform Commission

- **Jira ID:** `UT-54`
- **Epic:** `UT-51` (Users & Ventures)
- **Sprint:** 4
- **Story Points:** 3
- **Requirements Covered:** `FR-38`
- **Related Subtasks:** `UT-136` (Backend), `UT-137` (Frontend), `UT-138` (UI/UX)
- **Related NFRs:** `NFR-01` (OIDC/JWT auth & roles), `NFR-05` (Audit & soft delete), `NFR-19` (English documentation), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs)

## User Story
As an **admin**, I want to **configure the platform commission percentage**, so that **the business model can be adjusted**.

## Business Rules
1. Only authenticated users with the Admin role (UCE Admin / admin authority) can update the platform commission configuration (FR-38). Authenticated students (UCE_STUDENT) can read the active commission percentage via GET /api/v1/config/commission for the venture form preview (FR-37, US-05).
2. Non-admin users (`UCE_STUDENT`, `UCE_CLIENT`, or unauthenticated callers) cannot modify the commission percentage (`403` / `401` `ProblemDetail`).
3. The commission percentage must be within `[0, 100]` (inclusive, e.g., `0%` to `100%`); values outside this range must be rejected with `400 VALIDATION_ERROR` (`ProblemDetail`).
4. Updating the platform commission applies to **new ventures** (and commission previews in `US-05`) and **new purchases** going forward, without retroactively altering historical completed transactions.

## Acceptance Criteria (Given / When / Then)

### AC1: Admin updates commission within valid range (`0%`–`100%`)
- **Given** an authenticated admin submits a valid commission percentage between `0` and `100`
- **When** the update request succeeds
- **Then** the new platform commission percentage is persisted and returned (`200 OK`).

### AC2: Out-of-range commission rejected (`< 0` or `> 100`)
- **Given** an admin submits a commission percentage less than `0` or greater than `100`
- **When** the request is validated
- **Then** the API rejects it with `400 VALIDATION_ERROR` (`ProblemDetail`) and the UI shows a validation error.

### AC3: Non-admin access denied
- **Given** a non-admin user (`UCE_STUDENT` or `UCE_CLIENT`) or unauthenticated request
- **When** attempting to update the platform commission
- **Then** the request is denied (`403 FORBIDDEN` or `401 UNAUTHORIZED` `ProblemDetail`).

### AC4: Applied to new ventures and purchases
- **Given** the platform commission percentage has been updated
- **When** a new venture is created/previewed (`US-05`) or a new purchase is calculated
- **Then** the updated percentage is used.

## Edge Cases & Error Handling
- Decimal percentages (e.g., `5.0`, `12.5`) within `0` to `100` should be handled consistently without rounding drift.
- Missing initial configuration row should seed/default cleanly via migration or default value.
