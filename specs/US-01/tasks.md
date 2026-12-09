# US-01 — Implementation tasks

- [ ] Confirm the student registration contract (`POST /api/v1/auth/register` with `accountType: "STUDENT"` or omitted) across `AuthController`, `RegisterStudentService`, `KeycloakAdminAdapter`, `StudentSignUpForm`, and `postman/UCE Trade API.postman_collection.json`.
- [ ] Align backend password policy validation in `RegisterRequest` / `User.createStudent` (minimum 8 chars, uppercase, lowercase, digit) with `studentSignUpSchema` and the Postman documentation.
- [ ] Verify `@uce.edu.ec` email normalization/validation, required `faculty`, `400` RFC 7807 `VALIDATION_ERROR`, and `409` `CONFLICT` responses on both backend and `useStudentSignUp`.
- [ ] Verify Keycloak `UCE_STUDENT` role assignment and rollback (`deleteUser`) when role assignment or PostgreSQL persistence fails.
- [ ] Maintain and extend `UserTest`, `RegisterStudentServiceTest`, `AuthControllerTest`, and `KeycloakAdminAdapterTest` for student registration edge cases and password policy.
- [ ] Add frontend unit/component tests for `StudentSignUpForm` and `useStudentSignUp` covering loading, success, field validation, `409` conflict, server error, and navigation to `LoginPage`.
- [ ] Add structured registration events and bounded-cardinality Micrometer request/failure/duration/Keycloak metrics with zero PII or password exposure.
- [ ] Verify `GET /actuator/health` (`200`/`UP`) and readiness behavior without exposing sensitive configuration details.
- [ ] Update OpenAPI annotations and Postman assertions if validation details change.
- [ ] Run `cd backend/uce-trade-api && mvn test`; run `npm run build`, `npm run lint`, and `npm run test` from the repository root.
