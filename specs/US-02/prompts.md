# US-02 — AI prompts and traceability

Use these prompts only with the repository code and current story contract; review generated changes for security and architectural fit.

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect `AuthController`, `RegisterClientService`, `User.createClient`, `ClientSignUpForm`, `useClientSignUp`, `clientSignUpSchema`, and the Postman collection. Specify client sign-up (`accountType: CLIENT`, `UCE_CLIENT` role, optional `faculty`) and flag the `@uce.edu.ec` / password-complexity alignment gap between docs and current code.” | US02-R1–R4; US02-AC1–AC6 |
| **Implementation:** “Reconcile `@uce.edu.ec` rejection for `CLIENT` and password policy across `User.createClient`, `RegisterRequest`, and `clientSignUpSchema`. Preserve `POST /api/v1/auth/register` (`201`, RFC 7807 `400`/`409`), Keycloak `UCE_CLIENT` assignment/rollback, and the shell MVVM `ClientSignUpForm` flow without logging credentials.” | US02-R1–R4; US02-AC1–AC6 |
| **Testing:** “Update `UserTest`, `RegisterClientServiceTest`, `AuthControllerTest`, and add React tests for `ClientSignUpForm`/`useClientSignUp` covering valid client signup, optional `faculty`, institutional-email rejection, password policy, `409` duplicate email, Keycloak/DB rollback, and zero secret exposure.” | US02-R1–R4; US02-AC1–AC7 |
| **ODD review:** “Review client registration instrumentation for structured event names, correlation fields, bounded `account_type`/`reason` metric labels, PostgreSQL and Keycloak readiness, `/actuator/health`, and absence of email, password, or token values in logs.” | US02-R3–R4; US02-AC3–AC7 |
