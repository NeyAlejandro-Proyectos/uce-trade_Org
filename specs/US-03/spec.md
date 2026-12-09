# US-03 — Log in and manage authentication session

## User story

As a registered UCE student, client, or administrator, I want to authenticate with Keycloak OAuth2 / OIDC and maintain a verified JWT session so that I can securely access authorized UCE Trade features and log out when finished.

## Requirements

- **US03-R1 (FR-04):** A registered user can authenticate with their email and password against Keycloak realm `uce-trade` (`loginWithEmailAllowed: true`) via OAuth2/OIDC to obtain a signed JWT access token.
- **US03-R2 (NFR-01):** `backend/uce-trade-api` acts as a stateless OAuth2 Resource Server that validates `Authorization: Bearer <jwt>` tokens against Keycloak's issuer/JWKS and enforces `UCE_STUDENT`, `UCE_CLIENT`, and `UCE_ADMIN` realm roles server-side. Client-side role state in Zustand is strictly for UI rendering and never treated as authorization.
- **US03-R3:** An authenticated user can synchronize their Keycloak identity with the backend (`POST /api/v1/auth/sync`) so the local PostgreSQL `users` table stays aligned with verified Keycloak claims (`sub`/`keycloakId`, `email`, `fullName`, `role`).
- **US03-R4:** An authenticated user can log out; the shell clears `useSessionStore` (`user`, `accessToken`) unconditionally even if the remote revocation/logout request fails, and returns to the login screen.
- **US03-R5 (NFR-01):** Passwords, access tokens, refresh tokens, and `Authorization` headers never appear in logs, error payloads, or telemetry; invalid credentials return safe, generic authentication errors (`401` / `InvalidCredentialsError`) without user enumeration.

## Endpoint and UI touchpoints

- **Documented Keycloak & Postman contract (backend JWT resource-server and sync endpoints pending implementation):**
  - `POST {{keycloak_url}}/realms/uce-trade/protocol/openid-connect/token` (`Keycloak - Get Token` in Postman; `200 OK`, `400 Bad Request`, `401 Unauthorized`).
  - `POST /api/v1/auth/sync` (`Sync User` in Postman; Bearer JWT required for `UCE_STUDENT`, `UCE_CLIENT`, or `UCE_ADMIN`; expected `200 OK` updated, `201 Created` newly synced, `401 Unauthorized`).
- **Backend (`identity` module):** `SecurityConfig.java` currently sets `SessionCreationPolicy.STATELESS`, permits `POST /api/v1/auth/register`, `/actuator/health/**`, `/actuator/info`, `/v3/api-docs/**`, `/swagger-ui/**`, and requires `.anyRequest().authenticated()`. `pom.xml` currently includes `spring-boot-starter-security` but does not yet configure `spring-boot-starter-oauth2-resource-server`, Keycloak issuer/JWK Set URI, realm-role `JwtAuthenticationConverter`, or `/api/v1/auth/sync`.
- **Implemented UI (`frontend/web-app/shell`):** `LoginPage.tsx`, `LoginForm.tsx` (Email, Password, "Log in", "Sign up" link), `HomePage.tsx`, `UserMenu.tsx` ("Log out"), `useLogin.ts`, `useLogout.ts`, `useSessionStore.ts` (Zustand store holding `user: SessionUser | null` and `accessToken: string | null`), `model/login.ts` (`loginSchema`), `model/session.ts`, and `api/authApi.ts`. **Note:** `login()` and `logout()` in `authApi.ts` are currently mocked with demo accounts (`UT-90`) until the real Keycloak integration (`UT-91`) is connected.

## Acceptance criteria

- **US03-AC1 (US03-R1):** Given a registered user enters valid credentials in `LoginForm`, when authentication against Keycloak realm `uce-trade` succeeds, then a valid JWT `accessToken` and `SessionUser` (`id`, `fullName`, `email`, `role`) are stored in `useSessionStore`, and `App.tsx` transitions from `LoginPage` to the authenticated shell view.
- **US03-AC2 (US03-R1, US03-R5):** Given an incorrect email or wrong password, when submitted, then authentication fails with `401` / `InvalidCredentialsError`, `useLogin` clears only `password` (retaining `email`), displays a generic error message without confirming whether the email exists, and emits no credentials in logs.
- **US03-AC3 (US03-R1):** Given a blank password or malformed email in `LoginForm`, when submitted, then `loginSchema` displays field-level validation errors in the UI without sending an authentication request.
- **US03-AC4 (US03-R2):** Given a protected backend route is called without a token or with an expired, tampered, or wrong-issuer JWT, when processed by `SecurityConfig` / OAuth2 Resource Server, then the API returns `401 Unauthorized`; given a valid JWT lacking the required realm role, then it returns `403 Forbidden`.
- **US03-AC5 (US03-R3):** Given a valid Keycloak Bearer JWT, when `POST /api/v1/auth/sync` is called, then the backend creates (`201 Created`) or updates (`200 OK`) the local `users` record matched by `keycloakId` (`sub`) and returns the synchronized user representation.
- **US03-AC6 (US03-R4):** Given an authenticated user clicks "Log out" in `UserMenu`, when `useLogout` runs (even if remote session termination fails), then `useSessionStore` clears `user` and `accessToken` to `null` and `App.tsx` returns to `LoginPage`.
- **US03-AC7:** Given the service is running, when `GET /actuator/health` is requested, then it returns HTTP `200` with `{"status":"UP"}`; Keycloak/JWKS availability failures that affect token verification are surfaced in readiness/telemetry without exposing signing keys, tokens, or secrets.
