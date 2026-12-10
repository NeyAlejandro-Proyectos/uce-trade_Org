# US-03 — Log in and manage authentication session

## User story

As a registered UCE student, client, or administrator, I want to authenticate with Keycloak OAuth2 / OIDC and maintain a verified JWT session so that I can securely access authorized UCE Trade features and log out when finished.

## Requirements

- **US03-R1 (FR-04):** A registered user can authenticate with their email and password against Keycloak realm `uce-trade` (`loginWithEmailAllowed: true`) via OAuth2/OIDC Authorization Code + PKCE (`S256`, public client `uce-trade-web`) to obtain a signed JWT access token. The password is typed only on the Keycloak login page, never in the shell.
- **US03-R2 (NFR-01):** `backend/uce-trade-api` acts as a stateless OAuth2 Resource Server that validates `Authorization: Bearer <jwt>` tokens against Keycloak's issuer/JWKS and enforces `UCE_STUDENT`, `UCE_CLIENT`, and `UCE_ADMIN` realm roles server-side. Client-side role state in Zustand is strictly for UI rendering and never treated as authorization.
- **US03-R3:** An authenticated user can synchronize their Keycloak identity with the backend (`POST /api/v1/auth/sync`) so the local PostgreSQL `users` table stays aligned with verified Keycloak claims (`sub`/`keycloakId`, `email`, `fullName`, `role`).
- **US03-R4:** An authenticated user can log out; the shell clears `useSessionStore` (`user`, `accessToken`) unconditionally even if the remote revocation/logout request fails, and returns to the login screen.
- **US03-R5 (NFR-01):** Passwords, access tokens, refresh tokens, and `Authorization` headers never appear in logs, error payloads, or telemetry; invalid credentials return safe, generic authentication errors (`401` / `InvalidCredentialsError`) without user enumeration.

## Endpoint and UI touchpoints

- **Documented Keycloak & Postman contract (backend JWT resource-server and sync endpoints pending implementation):**
  - `POST {{keycloak_url}}/realms/uce-trade/protocol/openid-connect/token` (`Keycloak - Get Token` in Postman; `200 OK`, `400 Bad Request`, `401 Unauthorized`).
  - `POST /api/v1/auth/sync` (`Sync User` in Postman; Bearer JWT required for `UCE_STUDENT`, `UCE_CLIENT`, or `UCE_ADMIN`; expected `200 OK` updated, `201 Created` newly synced, `401 Unauthorized`).
- **Backend (`identity` module):** `SecurityConfig.java` currently sets `SessionCreationPolicy.STATELESS`, permits `POST /api/v1/auth/register`, `/actuator/health/**`, `/actuator/info`, `/v3/api-docs/**`, `/swagger-ui/**`, and requires `.anyRequest().authenticated()`. `pom.xml` currently includes `spring-boot-starter-security` but does not yet configure `spring-boot-starter-oauth2-resource-server`, Keycloak issuer/JWK Set URI, realm-role `JwtAuthenticationConverter`, or `/api/v1/auth/sync`.
- **Implemented UI (`frontend/web-app/shell`):** `LoginPage.tsx`, `LoginForm.tsx` (Email, "Continue", "Sign up" link), `HomePage.tsx`, `UserMenu.tsx` ("Log out"), `useLogin.ts`, `useAuthBootstrap.ts`, `useLogout.ts`, `useSessionStore.ts` (Zustand store holding `user: SessionUser | null` and `accessToken: string | null`), `config/keycloak.ts` (`keycloak-js`), `model/login.ts` (`loginSchema`), `model/session.ts`, and `api/authApi.ts`. `login()`, `syncSession()` and `logout()` use Keycloak and the API (`UT-24`); the `UT-90` mock was removed.

## Acceptance criteria

- **US03-AC1 (US03-R1):** Given a registered user enters a valid email in `LoginForm` and completes the Keycloak login page with valid credentials, when Keycloak redirects back with the authorization code and `keycloak-js` exchanges it using PKCE, then `POST /api/v1/auth/sync` is called and a valid JWT `accessToken` and `SessionUser` (`id`, `fullName`, `email`, `role`) are stored in `useSessionStore`, and `App.tsx` transitions from `LoginPage` to the authenticated shell view.
- **US03-AC2 (US03-R1, US03-R5):** Given an incorrect email or wrong password on the Keycloak login page, when submitted, then Keycloak rejects the login with a generic error message that does not confirm whether the email exists, the user stays on the Keycloak page, the shell never receives the password, and no credentials are emitted in logs.
- **US03-AC3 (US03-R1):** Given a blank or malformed email in `LoginForm`, when submitted, then `loginSchema` displays field-level validation errors in the UI without redirecting to Keycloak.
- **US03-AC4 (US03-R2):** Given a protected backend route is called without a token or with an expired, tampered, or wrong-issuer JWT, when processed by `SecurityConfig` / OAuth2 Resource Server, then the API returns `401 Unauthorized`; given a valid JWT lacking the required realm role, then it returns `403 Forbidden`.
- **US03-AC5 (US03-R3):** Given a valid Keycloak Bearer JWT, when `POST /api/v1/auth/sync` is called, then the backend creates (`201 Created`) or updates (`200 OK`) the local `users` record matched by `keycloakId` (`sub`) and returns the synchronized user representation.
- **US03-AC6 (US03-R4):** Given an authenticated user clicks "Log out" in `UserMenu`, when `useLogout` runs (even if remote session termination fails), then `useSessionStore` clears `user` and `accessToken` to `null` and `App.tsx` returns to `LoginPage`.
- **US03-AC7:** Given the service is running, when `GET /actuator/health` is requested, then it returns HTTP `200` with `{"status":"UP"}`; Keycloak/JWKS availability failures that affect token verification are surfaced in readiness/telemetry without exposing signing keys, tokens, or secrets.
