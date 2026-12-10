# US-04 — AI prompts and traceability

Use these prompts only with the repository code and current story contract; review generated changes for security and architectural fit.

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect `User`, `UserJpaEntity`, `SecurityConfig`, `HomePage`/`UserMenu`, `useSessionStore`, and the Postman `01 - Auth & Users` profile requests (`GET/PUT /api/v1/users/me`, `GET /api/v1/users/{userId}`). Specify private and public user profile behavior, explicitly marking unimplemented backend/UI parts.” | US04-R1–R5; US04-AC1–AC6 |
| **Implementation:** “Extend the `identity` hexagonal module with profile fields (`bio`, `phone`, `avatarUrl`), a versioned migration for `users`, `GetCurrentUser`/`GetPublicProfile`/`UpdateProfile` use cases, and `UserController`. Derive ownership from verified JWT `sub`, omit private PII from public responses, and validate `avatarUrl` safely.” | US04-R1–R5; US04-AC1–AC6 |
| **Frontend:** “Build user profile viewing and editing in `frontend/web-app/shell` using MVVM and Atomic Design, TanStack Query for `/api/v1/users/me`, React Hook Form + Zod validation, and explicit loading, validation, error, and success states. Keep `useSessionStore` limited to shared shell identity display.” | US04-R1–R4; US04-AC1–AC4 |
| **Testing/ODD:** “Test `/api/v1/users/me` (`200`, `400`, `401`, `404`), `/api/v1/users/{userId}` public-field filtering, immutable-field protection, and profile UI flows. Verify structured profile events, bounded `operation`/`reason` metrics, PostgreSQL readiness, `/actuator/health`, and zero PII in logs.” | US04-R1–R5; US04-AC1–AC7 |
