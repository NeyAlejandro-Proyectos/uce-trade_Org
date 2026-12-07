# US-01 — Register an account

## User story

As a UCE student or external client, I want to create an account with the appropriate identity role so that I can access the marketplace as the right kind of user.

## Requirements

- **US01-R1 (FR-01):** A visitor can submit a valid registration without an existing access token.
- **US01-R2 (FR-02):** Student registration requires an `@uce.edu.ec` email and faculty and creates a `UCE_STUDENT` identity.
- **US01-R3 (FR-03):** Client registration uses a non-`@uce.edu.ec` email and creates a `UCE_CLIENT` identity; faculty is optional.
- **US01-R4 (NFR-01):** Passwords are validated and credentials are handled only by the identity provider; secrets never appear in logs or client-visible errors.
- **US01-R5:** Duplicate email and invalid input produce stable, actionable errors without creating a partial account.

## Endpoint and UI touchpoints

- **Implemented API:** `POST /api/v1/auth/register` in the identity web adapter; public route. The Postman collection documents `201`, RFC 7807 `400`, and `409` responses. Student and client account types are selected through `accountType`.
- **Implemented UI surface:** `frontend/web-app/shell/src/pages/StudentSignUpPage.tsx`, `components/organisms/StudentSignUpForm.tsx`, `hooks/useStudentSignUp.ts`, `api/authApi.ts`, and `model/studentSignUp.ts`. Student form is implemented; the client form is explicitly a placeholder. The landing page can link visitors to the web-app registration route.
- **No login/session UI behavior is specified by this story.** OIDC login is owned by the shell/Keycloak integration.

## Acceptance criteria

- **US01-AC1 (US01-R1, US01-R2):** Given a visitor submits a valid student name, `@uce.edu.ec` email, faculty, and compliant password, when registration succeeds, then the API returns `201 Created`, Keycloak assigns `UCE_STUDENT`, and the UI presents a success state.
- **US01-AC2 (US01-R3):** Given a visitor chooses client registration and supplies a valid non-institutional email and compliant password, when registration succeeds, then the API returns `201 Created`, Keycloak assigns `UCE_CLIENT`, and the client UI presents success. Faculty may be omitted.
- **US01-AC3 (US01-R2, US01-R3):** Given an institutional email is used for a client account or a non-institutional email for a student account, when submitted, then the request is rejected with `400` and field/domain feedback; no identity is created.
- **US01-AC4 (US01-R4):** Given malformed data or a password that violates the documented minimum/uppercase/lowercase/digit policy, when submitted, then the API returns `400` using `application/problem+json` and the UI shows field-specific feedback without echoing the password.
- **US01-AC5 (US01-R5):** Given an already registered email, when submitted, then the API returns `409` and the UI identifies the email conflict without creating a second account.
- **US01-AC6 (US01-R5):** Given Keycloak user creation succeeds but role assignment fails, when the use case exits, then the partial Keycloak user is rolled back, the operation is reported as failed, and the UI does not show success.
- **US01-AC7:** Given the service is running, when `GET /actuator/health` is requested, then it returns HTTP `200` with status `UP`; registration tests do not require health details to expose secrets.
