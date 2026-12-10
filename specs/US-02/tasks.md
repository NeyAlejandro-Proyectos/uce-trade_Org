# US-02 — Implementation tasks

- [ ] Reconcile `CLIENT` registration rules across `User.createClient`, `RegisterRequest`, `clientSignUpSchema`, `AuthController` OpenAPI docs, `infra/keycloak/README.md`, and `postman/UCE Trade API.postman_collection.json` (allow any valid email including `@uce.edu.ec` for `CLIENT` per FR-03, enforce password complexity, keep `faculty` optional).
- [ ] Verify `POST /api/v1/auth/register` with `accountType: "CLIENT"` returns `201 Created` (`AccountType.CLIENT`, `UserRole.UCE_CLIENT`), RFC 7807 `400` `VALIDATION_ERROR`, and `409` `CONFLICT`.
- [ ] Verify `ClientSignUpForm`, `useClientSignUp`, `authApi.registerClient`, `clientSignUpSchema`, and `AccountTypeSelector` handle loading, success, field-level `400` errors, `409` duplicate email, server errors, and navigation to `StudentSignUpForm` / `LoginPage`.
- [ ] Verify Keycloak `UCE_CLIENT` role assignment and rollback (`deleteUser`) on role-assignment or PostgreSQL persistence failure.
- [ ] Update `UserTest`, `RegisterClientServiceTest`, and `AuthControllerTest` to cover valid `CLIENT` emails (including `@uce.edu.ec`), password policy, optional `faculty`, duplicate email, and rollback.
- [ ] Add frontend unit/component tests for `ClientSignUpForm` and `useClientSignUp` and keep `ClientSignUpForm.stories.tsx` aligned.
- [ ] Add structured registration events (`accountType=CLIENT`) and bounded-cardinality Micrometer metrics (`account_type=client`, bounded `reason`) without logging PII or passwords.
- [ ] Verify `GET /actuator/health` (`200`/`UP`) and readiness checks for PostgreSQL and Keycloak without exposing secrets.
- [ ] Update Postman client-registration example/assertions if request or validation messages change.
- [ ] Run `cd backend/uce-trade-api && mvn test`; run `npm run build`, `npm run lint`, and `npm run test` from the repository root.
