# US-02 — Technical plan

## Design

1. Reuse the `identity` module's `AuthController`, `RegisterClientUseCase` (`RegisterClientService`), `User` (`User.createClient`), `UserRepositoryPort` (`UserPersistenceAdapter` / `UserJpaEntity`), `IdentityProviderPort` (`KeycloakAdminAdapter`), and `GlobalExceptionHandler`. Enforce valid email normalization, email-format, and password invariants in `domain/` and `application/` as well as in the frontend model.
2. Reconcile the `CLIENT` contract across `User.createClient`, `RegisterRequest`, `clientSignUpSchema`, `AuthController` OpenAPI annotations, `infra/keycloak/README.md`, and `postman/UCE Trade API.postman_collection.json`: per Sprint 3 FR-03, allow any valid email address (including `@uce.edu.ec`) for `AccountType.CLIENT`, enforce password complexity (`8..128`, uppercase, lowercase, digit), and preserve optional `faculty` (`null` when omitted or blank).
3. Maintain `ClientSignUpForm.tsx`, `useClientSignUp.ts`, `authApi.ts` (`registerClient`), `model/clientSignUp.ts`, and `AccountTypeSelector.tsx` inside `frontend/web-app/shell` following MVVM and Atomic Design. Keep registration state local in `useClientSignUp` rather than storing transient signup inputs in `useSessionStore`.
4. Preserve Keycloak (`realm: uce-trade`) as credential and role authority (`UCE_CLIENT`), retaining rollback on role-assignment failure (`KeycloakAdminAdapter`) and persistence failure (`RegisterClientService`). Never log or persist raw passwords or tokens.
5. Maintain and extend `UserTest`, `RegisterClientServiceTest`, `AuthControllerTest`, and `KeycloakAdminAdapterTest` for client registration (including valid emails such as `@uce.edu.ec`, optional `faculty`, `409` conflict, and rollback); add React unit/component tests for `ClientSignUpForm` and `useClientSignUp` covering loading, success, validation, conflict, and API error states.

## ODD

- **Structured events:** Emit `identity.registration.started`, `identity.registration.succeeded`, `identity.registration.rejected`, and `identity.registration.failed` with timestamp, correlation ID, `accountType=CLIENT`, outcome/bounded error category, duration, and safe provider outcome. Never log `email`, `fullName`, `password`, tokens, or raw request payloads.
- **Health:** Verify `GET /actuator/health` responds `200`/`{"status":"UP"}`. PostgreSQL and Keycloak reachability are readiness dependencies for client registration; keep public health responses sanitized and separate from liveness probes.
- **Metrics:** Bounded-cardinality Micrometer metrics: `identity.registration.requests` and `identity.registration.failures` counters tagged only by `account_type=client` and bounded `reason` (`validation`, `conflict`, `keycloak_error`, `persistence_error`); `identity.registration.duration` timer; `identity.keycloak.request.duration` timer and failure counter. Alert on sustained Keycloak failures and elevated registration 5xx/latency.
- **Verification:** Assert that valid client registration (including `@uce.edu.ec`), validation/password/conflict cases, and rollback paths emit the expected structured events and metric increments without any PII or credential leakage.
