# US-01 — Technical plan

## Design

1. Reuse the identity module's `RegisterStudentUseCase` / `RegisterClientUseCase`, `AuthController`, `IdentityProviderPort`, and Keycloak outbound adapter. Keep account-type and domain validation in the domain/application layers, not only in React.
2. Preserve `POST /api/v1/auth/register` and its request fields (`fullName`, `email`, `password`, `accountType`, optional/required `faculty`). Maintain the current response contract: `201`, RFC 7807 `400`, and `409`.
3. Complete the client registration experience in the shell using the existing form primitives, `AccountTypeSelector`, `useStudentSignUp` pattern, and API/model boundaries. Keep client/server validation consistent. Use Zustand only if registration state must be shared between independently mounted shell components; the current form state is local.
4. Preserve Keycloak as credential and role authority. Treat role assignment failure as registration failure and retain rollback behavior. Do not include passwords, tokens, or raw credential payloads in logs.
5. Extend identity unit/integration tests and API tests; add UI tests for student/client success, invalid account domain, duplicate email, and service failure. Keep the Postman registration example and response assertions aligned.

## ODD

- **Structured events:** `identity.registration.started`, `identity.registration.succeeded`, `identity.registration.rejected`, and `identity.registration.failed`. Include correlation ID, account type, result/error category, duration, and safe provider outcome; never log email, password, token, or full request body.
- **Health:** Verify `GET /actuator/health` responds `200`/`UP`. Keycloak reachability is a readiness dependency for registration; distinguish readiness degradation from process liveness and do not expose provider credentials or detailed internal URLs in the public body.
- **Metrics:** `identity.registration.requests` and `identity.registration.failures` counters tagged only by `account_type` and bounded `reason`; `identity.registration.duration` timer; `identity.keycloak.request.duration` timer and failure counter. Alert on sustained Keycloak failures and increased registration 5xx/latency.
- **Verification:** Assert successful and rejected paths emit one appropriately classified event/metric, and that logs contain no submitted PII or secrets.
