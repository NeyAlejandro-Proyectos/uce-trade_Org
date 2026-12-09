# US-02 — Register a client account

## User story

As an external buyer or client, I want to create an account with my personal email so that I receive the `UCE_CLIENT` role and can access UCE Trade to interact with student entrepreneurs and buy products or services.

## Requirements

- **US02-R1 (FR-01):** A visitor can submit a client registration request without an existing access token via the public registration endpoint with `accountType: "CLIENT"`.
- **US02-R2 (FR-03):** Client registration requires a non-blank `fullName`, a valid non-`@uce.edu.ec` `email` (normalized to lowercase), and a compliant `password`, while `faculty` is optional (`null` when omitted or blank). Registration creates a `User` (`AccountType.CLIENT`, `UserRole.UCE_CLIENT`) in PostgreSQL and in Keycloak realm `uce-trade` with the `UCE_CLIENT` role.
- **US02-R3 (NFR-01):** Passwords are validated and forwarded only to Keycloak via `IdentityProviderPort` (`KeycloakAdminAdapter`); credentials never persist in PostgreSQL (`UserJpaEntity`) and never appear in logs, responses, or client-visible errors.
- **US02-R4:** Duplicate email (`409` `CONFLICT`) and validation/domain errors (`400` `VALIDATION_ERROR`) return RFC 7807 `application/problem+json` without creating partial accounts; any role-assignment or persistence failure after Keycloak user creation triggers rollback (`deleteUser`).

## Endpoint and UI touchpoints

- **Implemented API (`identity` module):** `POST /api/v1/auth/register` in `AuthController` (`SecurityConfig` permits it publicly). When `accountType` is `AccountType.CLIENT`, `AuthController` routes to `RegisterClientUseCase` (`RegisterClientService`), returning `201 Created` (`RegisterResponse` with `accountType: "CLIENT"`, `role: "UCE_CLIENT"`, `faculty: null` when omitted) or RFC 7807 `application/problem+json` (`400` `VALIDATION_ERROR`, `409` `CONFLICT`).
- **Implemented UI (`frontend/web-app/shell`):** `StudentSignUpPage.tsx` toggles via `AccountTypeSelector.tsx` (`value="client"`) to `ClientSignUpForm.tsx`, backed by `useClientSignUp.ts`, `authApi.ts` (`registerClient`), and `model/clientSignUp.ts` (`clientSignUpSchema`), with Storybook documentation in `storybook/organisms/ClientSignUpForm.stories.tsx` and a "Log in" navigation link to `LoginPage.tsx`.
- **Contract alignment note:** `AuthController` OpenAPI documentation, `infra/keycloak/README.md`, and `postman/UCE Trade API.postman_collection.json` specify that `CLIENT` registration rejects `@uce.edu.ec` emails and requires uppercase/lowercase/digit password complexity. Currently, `User.createClient` (`UserTest.createClientAcceptsUceEmailAndAssignsClientRole`) still permits `@uce.edu.ec` emails and checks only `min 8` characters, and `clientSignUpSchema` checks email format without explicitly rejecting `@uce.edu.ec`. Reconciling this rule across domain, Zod schema, and tests is part of this story's plan.

## Acceptance criteria

- **US02-AC1 (US02-R1, US02-R2):** Given a visitor submits a valid `fullName`, non-institutional personal `email` (e.g., `@gmail.com`), and compliant `password` with `accountType: "CLIENT"` (and `faculty` omitted or optional), when registration succeeds, then the API returns `201 Created` with normalized lowercase email, `accountType: "CLIENT"`, and `role: "UCE_CLIENT"`, Keycloak assigns `UCE_CLIENT`, PostgreSQL persists the `users` row, and `ClientSignUpForm` presents a success alert.
- **US02-AC2 (US02-R2):** Given a visitor submits an `@uce.edu.ec` email for a `CLIENT` registration (once the documented domain guard is enforced), when submitted, then `clientSignUpSchema` and `User.createClient` reject the request with `400` (`VALIDATION_ERROR`, `application/problem+json`) directing UCE students to Student sign-up, and no account is created.
- **US02-AC3 (US02-R3):** Given malformed data or a password violating the minimum/uppercase/lowercase/digit policy (or mismatched `confirmPassword` in UI), when submitted, then the API returns `400` (`application/problem+json`) and `useClientSignUp` renders field-level errors without echoing the password.
- **US02-AC4 (US02-R4):** Given an email that is already registered, when submitted, then the API returns `409` (`CONFLICT`, `application/problem+json`) and `ClientSignUpForm` highlights the `email` field conflict without creating a second account.
- **US02-AC5 (US02-R4):** Given Keycloak user creation succeeds but role assignment or PostgreSQL persistence fails, when the use case exits, then the partial Keycloak user is rolled back (`deleteUser`), the failure propagates, and the UI presents an error alert instead of success.
- **US02-AC6 (US02-R1):** Given the visitor toggles to "Student" in `AccountTypeSelector` or clicks "Log in" in `ClientSignUpForm`, when interacted with, then the shell switches to `StudentSignUpForm` (`US-01`) or navigates to `LoginPage` (`US-03`).
- **US02-AC7:** Given the service is running, when `GET /actuator/health` is requested, then it returns HTTP `200` with `{"status":"UP"}`; client-registration tests do not require health details to expose secrets or internal provider URLs.
