# US-03 — AI prompts and traceability

Use these prompts only with the repository code and current story contract; review generated changes for security and architectural fit.

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect `SecurityConfig`, `pom.xml`, `infra/keycloak/realm-export.json`, `LoginPage`/`LoginForm`/`UserMenu`, `useLogin`/`useLogout`/`useSessionStore`, `authApi.ts`, and Postman (`Keycloak - Get Token`, `Sync User`). Specify Keycloak OAuth2/JWT login, session management, and user sync, clearly marking mocked vs pending backend parts.” | US03-R1–R5; US03-AC1–AC6 |
| **Implementation:** “Configure `uce-trade-api` as an OAuth2 Resource Server validating Keycloak realm `uce-trade` JWTs and realm roles, and implement `POST /api/v1/auth/sync` in `identity`. Connect `shell/src/api/authApi.ts` to the real auth flow while keeping `useLogin`, `useLogout`, and `useSessionStore` clean and secret-free.” | US03-R1–R5; US03-AC1–AC6 |
| **Testing:** “Add `MockMvc` security tests for valid JWTs, `401` invalid/expired/missing tokens, `403` role denials, and `/api/v1/auth/sync` create/update behavior, plus React tests for `LoginForm`, `useLogin`, `useLogout`, `UserMenu`, and `useSessionStore`.” | US03-R1–R5; US03-AC1–AC7 |
| **ODD review:** “Review login, JWT validation, and `/api/v1/auth/sync` instrumentation for structured event names, bounded failure labels, Keycloak/JWKS readiness, `/actuator/health`, and zero exposure of passwords, JWTs, or `Authorization` headers in logs or errors.” | US03-R2, US03-R5; US03-AC2–AC7 |
