# US-01 — AI prompts and traceability

Use these prompts only with the repository code and current story contract; review generated changes for security and architectural fit.

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect `AuthController`, `RegisterStudentService`, `User.createStudent`, `KeycloakAdminAdapter`, `StudentSignUpPage`/`StudentSignUpForm`, `studentSignUpSchema`, and the Postman collection. Specify UCE student entrepreneur registration (`accountType: STUDENT`, `UCE_STUDENT` role) and explicitly document any validation gaps between frontend and backend.” | US01-R1–R4; US01-AC1–AC6 |
| **Implementation:** “Align backend password complexity validation in `RegisterRequest` and `User.createStudent` with `studentSignUpSchema` while preserving `POST /api/v1/auth/register` (`201`, RFC 7807 `400`/`409`) and Keycloak `UCE_STUDENT` assignment/rollback. Keep student signup UI aligned with MVVM and Atomic Design without logging credentials.” | US01-R1–R4; US01-AC1–AC5 |
| **Testing:** “Extend `UserTest`, `RegisterStudentServiceTest`, `AuthControllerTest`, and add React tests for `StudentSignUpForm`/`useStudentSignUp` covering valid student registration, non-`@uce.edu.ec` rejection, missing faculty, password policy, duplicate email (`409`), Keycloak/DB rollback, and absence of secrets in output.” | US01-R1–R4; US01-AC1–AC7 |
| **ODD review:** “Review student registration instrumentation for structured event names, correlation fields, bounded `account_type`/`reason` metric labels, Keycloak and PostgreSQL readiness, `/actuator/health`, and complete absence of email, password, or token values in logs.” | US01-R3–R4; US01-AC3–AC7 |
