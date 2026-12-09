# US-04 — View and manage user profile

## User story

As an authenticated UCE Trade user (student, client, or administrator), I want to view and update my profile details—and allow visitors to view public user profiles—so that my identity, faculty, biography, avatar, and contact information stay accurate and properly scoped.

## Requirements

- **US04-R1:** An authenticated user (`UCE_STUDENT`, `UCE_CLIENT`, or `UCE_ADMIN`) can retrieve their own complete profile via `GET /api/v1/users/me`.
- **US04-R2:** An authenticated user can update their own editable profile fields (`fullName`, `faculty`, `bio`, `phone`, `avatarUrl`) via `PUT /api/v1/users/me` with server-side validation; immutable identity fields (`id`, `keycloakId`, `email`, `accountType`, `role`) cannot be modified or self-escalated through profile updates.
- **US04-R3:** Any visitor can retrieve a user's public profile via `GET /api/v1/users/{userId}` containing only public-safe attributes (`id`, `fullName`, `faculty`, `bio`, `avatarUrl`, `accountType`/`role`), omitting private PII such as `phone`, personal `email`, and internal `keycloakId`.
- **US04-R4:** Profile avatars store validated external/object-storage URLs (`avatarUrl`), never binary image payloads in PostgreSQL; URL validation rejects unsafe schemes (e.g., `javascript:`, `data:`) or malformed URLs.
- **US04-R5 (NFR-05):** Profile reads and updates enforce authentication on `/me` routes (`401`), return RFC 7807 `application/problem+json` validation errors (`400`), and emit auditable, PII-free observability events.

## Endpoint and UI touchpoints

- **Documented Postman contract (backend endpoints and schema extensions pending implementation):**
  - `GET /api/v1/users/me` (`Get Current User`; Bearer JWT; expected `200 OK`, `401 Unauthorized`, `404 Not Found` if not synced yet).
  - `PUT /api/v1/users/me` (`Update Current User`; Bearer JWT; request body: `fullName`, `faculty`, `bio`, `phone`, `avatarUrl`; expected `200 OK`, `400 Bad Request`, `401 Unauthorized`).
  - `GET /api/v1/users/{userId}` (`Get User by ID`; public route; expected `200 OK`, `404 Not Found`).
- **Backend (`identity` module):** Currently only registration (`AuthController`) and core user fields (`id`, `keycloakId`, `fullName`, `email`, `faculty`, `accountType`, `role`, `createdAt` in `User` and `UserJpaEntity`) exist. Implementing this story adds profile query/update use cases and ports, a `UserController` under `identity/adapters/in/web/`, `SecurityConfig` rules permitting `GET /api/v1/users/{userId}` while requiring auth on `/api/v1/users/me`, and a versioned schema migration adding `bio`, `phone`, `avatar_url`, and `updated_at` to `users`.
- **UI (`frontend/web-app/shell`):** Currently `HomePage.tsx` and `UserMenu.tsx` render only a minimal placeholder greeting (`fullName`, `email`, `role`) from `useSessionStore` (`model/session.ts`). Full profile viewing and editing screens/components belong in `shell` using MVVM (`pages/`, `components/`, `hooks/` with TanStack Query for `/api/v1/users/me`, `api/`, `model/` with Zod validation) and Atomic Design.

## Acceptance criteria

- **US04-AC1 (US04-R1):** Given an authenticated user whose record exists in `users`, when `GET /api/v1/users/me` is requested with a valid Bearer JWT, then the API returns `200 OK` with their profile details and the UI handles loading, loaded, and error states; if the user is not yet synced, the API returns `404 Not Found`.
- **US04-AC2 (US04-R1, US04-R2):** Given an unauthenticated request or an invalid/expired Bearer JWT, when `GET /api/v1/users/me` or `PUT /api/v1/users/me` is called, then the API returns `401 Unauthorized` and no profile data is read or modified.
- **US04-AC3 (US04-R2, US04-R4):** Given an authenticated user submits valid `fullName`, `faculty`, `bio`, `phone`, and `avatarUrl` to `PUT /api/v1/users/me`, when saved, then the API returns `200 OK` with the updated profile, persists changes in PostgreSQL, refreshes the profile view (and `SessionUser.fullName` in `useSessionStore` if displayed in the shell header), and preserves immutable `id`, `email`, `accountType`, and `role`.
- **US04-AC4 (US04-R2, US04-R4, US04-R5):** Given blank `fullName`, missing `faculty` for `STUDENT`, oversized `bio`, malformed `phone`, or an invalid/unsafe `avatarUrl`, when submitted to `PUT /api/v1/users/me`, then the API returns `400` (`VALIDATION_ERROR`, `application/problem+json`) and the UI renders field-level validation errors without saving partial updates.
- **US04-AC5 (US04-R3):** Given an existing `userId`, when a visitor requests `GET /api/v1/users/{userId}`, then the API returns `200 OK` with only public-safe profile fields (excluding `phone`, personal `email`, and internal `keycloakId`); given an unknown `userId`, the API returns `404 Not Found`.
- **US04-AC6 (US04-R2):** Given a caller includes `role`, `accountType`, `email`, `keycloakId`, or another user's `id` in `PUT /api/v1/users/me`, when processed, then identity ownership is derived strictly from the verified JWT `sub` and privileged/immutable fields cannot be altered.
- **US04-AC7:** Given the service is running, when `GET /actuator/health` is requested, then it returns HTTP `200` with `{"status":"UP"}`; PostgreSQL connectivity required for profile reads/writes is reflected in sanitized readiness telemetry.
