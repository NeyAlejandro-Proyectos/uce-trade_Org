# US-01 — Register a UCE student entrepreneur account

## User story

As a UCE student entrepreneur, I want to create an account with my `@uce.edu.ec` institutional email and faculty so that I receive the `UCE_STUDENT` role and can access UCE Trade as a student seller.

## Requirements

- **US01-R1 (FR-01):** A visitor can submit a valid student registration request without an existing access token via the public registration endpoint.
- **US01-R2 (FR-02):** Student registration (`accountType: "STUDENT"`, default when omitted) requires a non-blank `fullName`, a valid `@uce.edu.ec` `email` (normalized to lowercase), a non-blank `faculty`, and a compliant `password`, creating a `User` (`AccountType.STUDENT`, `UserRole.UCE_STUDENT`) in PostgreSQL and in Keycloak realm `uce-trade` with the `UCE_STUDENT` role.
- **US01-R3 (NFR-01):** Passwords are validated and forwarded only to Keycloak via `IdentityProviderPort` (`KeycloakAdminAdapter`); credentials never persist in PostgreSQL (`UserJpaEntity`) and never appear in logs, responses, or client-visible errors.
- **US01-R4:** Duplicate email (`409` `CONFLICT`) and validation/domain errors (`400` `VALIDATION_ERROR`) return RFC 7807 `application/problem+json` without creating partial accounts; any role-assignment or persistence failure after Keycloak user creation triggers rollback (`deleteUser`).

## Endpoint and UI touchpoints

- **Implemented API (`identity` module):** `POST /api/v1/auth/register` in `AuthController` (`SecurityConfig` permits it publicly). `RegisterRequest` defaults `accountType` to `AccountType.STUDENT` and routes to `RegisterStudentUseCase` (`RegisterStudentService`). Returns `201 Created` (`RegisterResponse`) or RFC 7807 `application/problem+json` (`400` `VALIDATION_ERROR`, `409` `CONFLICT`) via `GlobalExceptionHandler`.
- **Implemented UI (`frontend/web-app/shell`):** `StudentSignUpPage.tsx` (renders `AccountTypeSelector.tsx` to switch between student and client forms), `StudentSignUpForm.tsx`, `useStudentSignUp.ts`, `authApi.ts` (`registerStudent`), and `model/studentSignUp.ts` (`studentSignUpSchema`). Includes navigation via "Log in" to `LoginPage.tsx`. `frontend/landing/` may link visitors to the web-app registration route.
- **Contract alignment note:** Frontend `studentSignUpSchema` enforces password complexity (`>= 8` chars, uppercase, lowercase, digit) and `confirmPassword` matching, matching the Postman collection documentation (`postman/UCE Trade API.postman_collection.json`); backend `RegisterRequest`/`User.createStudent` currently enforces `8..128` characters without character-class checks. Reconcile backend password validation with the documented policy.
- **Client registration (`accountType: "CLIENT"`), login/logout, and user profile flows** are specified separately in `US-02`, `US-03`, and `US-04`.

## Acceptance criteria

- **US01-AC1 (US01-R1, US01-R2):** Given a visitor submits a valid `fullName`, `@uce.edu.ec` `email`, non-blank `faculty`, and compliant `password` (with `accountType: "STUDENT"` or omitted), when registration succeeds, then the API returns `201 Created` with normalized lowercase email, `accountType: "STUDENT"`, and `role: "UCE_STUDENT"`, Keycloak assigns `UCE_STUDENT`, PostgreSQL persists the `users` row, and `StudentSignUpForm` presents a success alert.
- **US01-AC2 (US01-R2):** Given a visitor submits a non-`@uce.edu.ec` email or omits `faculty` on student registration, when submitted, then `studentSignUpSchema` blocks invalid input in the UI and the API rejects the request with `400` (`VALIDATION_ERROR`, `application/problem+json`) without creating a Keycloak or database record.
- **US01-AC3 (US01-R3):** Given malformed JSON or a password violating the minimum/uppercase/lowercase/digit policy (or mismatched `confirmPassword` in UI), when submitted, then the API returns `400` (`application/problem+json`) and `useStudentSignUp` shows field-specific feedback without echoing the password.
- **US01-AC4 (US01-R4):** Given an already registered `@uce.edu.ec` email, when submitted, then the API returns `409` (`CONFLICT`, `application/problem+json`) and `StudentSignUpForm` highlights the `email` conflict without creating a duplicate account.
- **US01-AC5 (US01-R4):** Given Keycloak user creation succeeds but role assignment or PostgreSQL persistence fails, when the use case exits, then the partial Keycloak user is deleted (rolled back), the operation fails, and the UI shows an error state rather than success.
- **US01-AC6 (US01-R1):** Given the visitor selects "Client" in `AccountTypeSelector` or clicks "Log in" in `StudentSignUpForm`, when interacted with, then the shell switches to `ClientSignUpForm` (`US-02`) or navigates to `LoginPage` (`US-03`).
- **US01-AC7:** Given the service is running, when `GET /actuator/health` is requested, then it returns HTTP `200` with `{"status":"UP"}`; registration tests do not require health details to expose provider credentials or secrets.
