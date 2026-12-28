# US-07: Explorer Catalog with Pagination

- **Jira ID:** `UT-28`
- **Epic:** `UT-52` (Marketplace)
- **Sprint:** 6
- **Story Points:** 3
- **Requirements Covered:** `FR-09`
- **Depends on:** `US-05` (`UT-26`, ventures table), `US-16` (`UT-140`, approve/reject endpoints: without them no venture can reach `APPROVED` through the application)
- **Blocks:** `US-06` (`UT-27`) and `US-08` (`UT-29`), which reuse the categories table and the catalog query
- **Related NFRs:** `NFR-09` (Hexagonal Architecture), `NFR-14` (Responsive UI), `NFR-15` (WCAG 2.1 AA), `NFR-19` (English documentation), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs), `NFR-29` (MVVM and query conventions)

## User Story
As a **client**, I want to **browse the Explorer catalog with pagination**, so that **I can see all approved ventures**.

## Business Rules
1. The catalog is public: it can be read without signing in (API Specification 3.3).
2. Only ventures with status `APPROVED` that are not soft-deleted appear. `PENDING` and `REJECTED` ventures are never returned, not even to their owner.
3. The catalog shows 20 ventures per page (`FR-09`). `size` defaults to `20` and cannot exceed `20`.
4. Ventures are ordered by creation date, newest first, with `id` as the tie-breaker, so a venture never appears on two pages of an unchanged catalog.
5. Each item exposes only public data: `id`, `title`, `categoryName`, `price`, `averageRating`, `thumbnailUrl` and `status`. Owner data, commission and net earnings are not exposed.
6. Categories are stored in PostgreSQL and served by `GET /api/v1/categories`. They keep the UUIDs that the venture form already uses, so existing ventures stay linked to their category.

## Acceptance Criteria (Given / When / Then)

### AC1: Only approved ventures appear
- **Given** ventures in `PENDING`, `APPROVED` and `REJECTED` status, and one approved venture that was soft-deleted
- **When** anyone calls `GET /api/v1/catalog/ventures`
- **Then** the API returns `200 OK` with only the `APPROVED` ventures that are not deleted.

### AC2: 20 ventures per page
- **Given** 45 approved ventures
- **When** the catalog is requested with `page=0`, `page=1` and `page=2`
- **Then** the pages contain 20, 20 and 5 items, with `totalElements = 45` and `totalPages = 3`, and no venture is repeated.

### AC3: Browse the pages in the Explorer
- **Given** a visitor or a signed-in user on `/explorer` with more than 20 approved ventures
- **When** they select another page
- **Then** the ventures of that page are shown, the page number is kept in the URL, and the browser Back button returns to the previous page.

### AC4: Public access
- **Given** a visitor who has not signed in
- **When** they open `/explorer`
- **Then** the catalog is shown without redirecting them to `/login`.

### AC5: Empty catalog
- **Given** there are no approved ventures
- **When** the Explorer loads
- **Then** the API returns `200 OK` with `items: []` and `totalElements: 0`, and the UI shows an empty-state message.

### AC6: Invalid pagination parameters (`400`)
- **Given** `page < 0`, `size < 1`, `size > 20` or a value that is not a number
- **When** the catalog is requested
- **Then** the API returns `400 VALIDATION_ERROR` (`RFC 7807` `ProblemDetail`).

### AC7: List the categories
- **Given** the categories were created by the database migration
- **When** anyone calls `GET /api/v1/categories`
- **Then** the API returns `200 OK` with the six categories (`id`, `name`, `slug`, `iconUrl`).

## Edge Cases & Error Handling
- A page after the last one returns `200 OK` with an empty `items` list and the real totals.
- When a student edits an approved venture it goes back to `PENDING` (`US-05`), so it leaves the catalog until an admin approves it again.
- `averageRating` is `null` until reviews exist (`US-15`); the UI shows "No ratings yet" instead of `0`.
- `thumbnailUrl` is `null` until venture images are implemented; the UI shows a placeholder image.
- If the API fails or returns `429`, the UI shows an error message with a "Try again" button.

## Out of Scope
- Search and category filter controls (`US-08`).
- Venture details page (`/ventures/:id`). See the open decision below.
- Venture image upload.

## Open Decisions
- **Venture details page:** the Front-end Architecture defines `/ventures/:id` and the API Specification defines `GET /api/v1/ventures/{id}`, but the endpoint is not implemented and no Marketplace user story covers it. Until the Product Owner decides, the venture cards are not links.
