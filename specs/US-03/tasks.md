# US-03 — Implementation tasks

- [ ] Add `spring-boot-starter-oauth2-resource-server` and configure Keycloak OIDC `issuer-uri` / `jwk-set-uri` for realm `uce-trade` in `backend/uce-trade-api/src/main/resources/application.yml`.
- [ ] Update `SecurityConfig` with `.oauth2ResourceServer(...)` and a `JwtAuthenticationConverter` mapping Keycloak `realm_access.roles` (`UCE_STUDENT`, `UCE_CLIENT`, `UCE_ADMIN`) to Spring Security authorities.
- [ ] Implement `SyncUserUseCase`, `SyncUserService`, and `POST /api/v1/auth/sync` in `AuthController` returning `200`/`201` for valid JWTs and `401` for unauthenticated requests.
- [ ] Replace the `UT-90` mock `login()` and `logout()` in `frontend/web-app/shell/src/api/authApi.ts` with the real Keycloak OAuth2/OIDC flow (`UT-91`) and sync call while preserving `useLogin`, `useLogout`, and `useSessionStore` contracts.
- [ ] Verify `LoginForm`, `LoginPage`, `UserMenu`, and `App.tsx` handle loading, invalid credentials (clearing only password), validation errors, server failures, "Sign up" navigation, and guaranteed session cleanup on logout.
- [ ] Add backend unit and `MockMvc` security tests covering valid JWT claims/roles, `401` on missing/expired/invalid JWT, `403` on insufficient role, and `POST /api/v1/auth/sync` create/update paths.
- [ ] Add frontend unit/component tests for `LoginForm`, `useLogin`, `useLogout`, `UserMenu`, and `useSessionStore`, and keep `LoginForm.stories.tsx` and `UserMenu.stories.tsx` aligned.
- [ ] Add structured auth/JWT/sync events and bounded-cardinality Micrometer metrics; verify no tokens, passwords, or `Authorization` headers are logged.
- [ ] Verify `GET /actuator/health` (`200`/`UP`) and Keycloak/JWKS + PostgreSQL readiness behavior without exposing sensitive configuration.
- [ ] Update Postman `Keycloak - Get Token` and `Sync User` assertions; run `cd backend/uce-trade-api && mvn test` and root `npm run build`, `npm run lint`, and `npm run test`.
