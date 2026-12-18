# US-01 — Technical plan

## Design

1. Reuse the `identity` module's `AuthController`, `RegisterStudentUseCase` (`RegisterStudentService`), `User` (`User.createStudent`), `UserRepositoryPort` (`UserPersistenceAdapter` / `UserJpaEntity`), `IdentityProviderPort` (`KeycloakAdminAdapter`), and `GlobalExceptionHandler`. Keep `@uce.edu.ec`, `faculty`, and password invariants in `domain/` and `application/`, not only in React.
2. Preserve `POST /api/v1/auth/register` (`accountType: "STUDENT"` or omitted) and its contract: `201 Created` (`RegisterResponse`), RFC 7807 `400` (`VALIDATION_ERROR`), and `409` (`CONFLICT`). Align `RegisterRequest` / `User.createStudent` password character-class validation (uppercase, lowercase, digit, length `8..128`) with `studentSignUpSchema` and the Postman collection.
3. Maintain `StudentSignUpPage.tsx`, `StudentSignUpForm.tsx`, `AccountTypeSelector.tsx`, `useStudentSignUp.ts`, `authApi.ts` (`registerStudent`), and `model/studentSignUp.ts` following MVVM and Atomic Design. Keep form state local to `useStudentSignUp`; do not place transient signup form fields in `useSessionStore`.
4. Preserve Keycloak (`realm: uce-trade`) as credential and role authority (`UCE_STUDENT`). Retain rollback in both `KeycloakAdminAdapter` (role-assignment failure) and `RegisterStudentService` (database persistence failure). Never store or log passwords, tokens, or raw credential payloads.
5. Maintain and extend `UserTest`, `RegisterStudentServiceTest`, `AuthControllerTest`, `KeycloakAdminAdapterTest`, and `UserPersistenceAdapterTest`, and add frontend component/hook tests for `StudentSignUpForm` and `useStudentSignUp` (loading, success, validation, `409` conflict, and API failure). Keep Postman registration assertions aligned.

## ODD

- **Structured events:** `identity.registration.started`, `identity.registration.succeeded`, `identity.registration.rejected`, and `identity.registration.failed`. Include timestamp, correlation ID, `accountType=STUDENT`, outcome/bounded error category, duration, and safe provider outcome; never log `email`, `fullName`, `password`, tokens, or raw request payloads.
- **Health:** Verify `GET /actuator/health` responds `200`/`{"status":"UP"}`. PostgreSQL and Keycloak reachability are readiness dependencies for student registration; distinguish readiness degradation from process liveness and keep public health bodies sanitized without internal credentials or URLs.
- **Metrics:** Bounded-cardinality Micrometer metrics: `identity.registration.requests` and `identity.registration.failures` counters tagged only by `account_type=student` and bounded `reason` (`validation`, `conflict`, `keycloak_error`, `persistence_error`); `identity.registration.duration` timer; `identity.keycloak.request.duration` timer and failure counter. Alert on sustained Keycloak failures and elevated registration 5xx/latency.
- **Verification:** Assert successful, rejected (`400`/`409`), and rolled-back paths emit the expected structured event and metric increments without leaking PII or secrets in logs.
