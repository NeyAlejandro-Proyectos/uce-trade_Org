# US-06: Home Page with Categories and Featured Ventures

- **Jira ID:** `UT-27`
- **Epic:** `UT-52` (Marketplace)
- **Sprint:** 6
- **Story Points:** 3
- **Requirements Covered:** `FR-08`
- **Depends on:** `US-07` (`UT-28`, categories table and venture card), `US-16` (`UT-140`, approve/reject endpoints)
- **Related NFRs:** `NFR-14` (Responsive UI), `NFR-15` (WCAG 2.1 AA), `NFR-16` (Branding), `NFR-19` (English documentation), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs), `NFR-29` (MVVM and query conventions)

## User Story
As a **visitor**, I want to **see categories and featured ventures on the Home page**, so that **I can discover popular services**.

## Business Rules
1. The Home page (`/home`) is public. Visitors do not need to sign in.
2. It shows all the business categories.
3. It shows at most **8** featured ventures, and only `APPROVED` ventures that are not soft-deleted.
4. Featured ventures are ranked by total sales (highest first), then by average rating (highest first, ventures without a rating last), then by creation date (newest first).
5. Selecting a category opens the Explorer filtered by that category (`/explorer?categoryId=...`).
6. Signed-in users keep access to their profile and to the logout action from the Home page.

## Acceptance Criteria (Given / When / Then)

### AC1: Show all categories
- **Given** the six categories exist
- **When** a visitor opens `/home`
- **Then** the page shows the six categories with their names.

### AC2: Show up to 8 featured ventures
- **Given** 12 approved ventures
- **When** the Home page loads
- **Then** exactly 8 featured ventures are shown, each with its title, category, price and rating.

### AC3: Ranking by sales and ratings
- **Given** approved ventures A (10 sales, rating 4.0), B (10 sales, rating 4.8) and C (3 sales, rating 5.0)
- **When** `GET /api/v1/catalog/home` is called
- **Then** the featured ventures are returned in the order B, A, C.

### AC4: Only approved ventures are featured
- **Given** a `PENDING` or `REJECTED` venture with more sales than any approved venture
- **When** the Home page loads
- **Then** that venture is not shown.

### AC5: Go to a category
- **Given** a visitor on the Home page
- **When** they select the "Design" category
- **Then** the Explorer opens at `/explorer` with the "Design" category in the URL.

### AC6: Public access and session actions
- **Given** a visitor who has not signed in
- **When** they open `/home`
- **Then** the page is shown with a "Log in" action and without redirecting to `/login`; a signed-in user sees their user menu instead.

### AC7: No featured ventures yet
- **Given** there are no approved ventures
- **When** the Home page loads
- **Then** the categories are still shown, and the featured section displays an empty-state message.

## Edge Cases & Error Handling
- Orders and reviews are not implemented yet, so today every venture has 0 sales and no rating. In that case the ranking shows the newest approved ventures first.
- With fewer than 8 approved ventures, only the existing ones are shown.
- A category without an icon (`iconUrl = null`) shows a default icon.
- If the API fails or returns `429`, the page shows an error message with a "Try again" button.

## Out of Scope
- The informative landing page (`/landing`, `US-22`).
- Student and admin dashboards (`US-19`, `US-18`): `/student/dashboard` and `/admin/dashboard` keep their current content.
- Redis cache for the featured ventures (`catalog:featured` in the Data Model). The API does not use Redis yet.
