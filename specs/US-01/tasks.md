# US-01 — Implementation tasks

- [ ] Confirm the request/response contract and role/domain rules against `AuthController`, identity use cases, Keycloak realm roles, and the Postman registration request.
- [ ] Complete the client registration UI using the shell's existing MVVM/Atomic Design conventions; retain the working student flow.
- [ ] Keep frontend and server validation aligned for account type, email domain, required faculty, and password policy.
- [ ] Verify duplicate-email mapping to `409` and RFC 7807 validation mapping to `400`; verify partial Keycloak registration is rolled back on role-assignment failure.
- [ ] Add/extend domain and use-case tests for student and client success, both domain mismatch cases, duplicate email, and provider/role-assignment failure.
- [ ] Add UI/API tests for loading, success, validation, conflict, and service-unavailable/error states. Ensure no password appears in rendered errors or logs.
- [ ] Add structured registration events and bounded-cardinality request/failure/duration/provider metrics.
- [ ] Verify actuator health response and Keycloak readiness behavior without exposing sensitive health details.
- [ ] Update Postman request/response assertions and relevant API documentation if the contract changes.
- [ ] Run `cd backend/uce-trade-api && mvn test`; run `npm run build`, `npm run lint`, and `npm run test` from the repository root for frontend changes.
