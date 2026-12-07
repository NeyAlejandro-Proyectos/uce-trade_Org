# US-01 — AI prompts and traceability

Use these prompts only with the repository code and current story contract; review generated changes for security and architectural fit.

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect the existing identity controller, registration use cases, Keycloak adapter/realm roles, shell signup page, and Postman contract. Specify student and client registration using the existing `/api/v1/auth/register` request shape. Do not invent implemented behavior; call out the client UI placeholder and define exact validation and error outcomes.” | US01-R1–R5; US01-AC1–AC6 |
| **Implementation:** “Complete the client signup experience in the existing React shell by following the student form's MVVM and component patterns. Reuse the registration API; enforce account-type email/faculty rules on the server and client. Preserve `201`/RFC 7807 `400`/`409` semantics and Keycloak role assignment/rollback. Do not log or expose credentials.” | US01-R1–R5; US01-AC1–AC6 |
| **Testing:** “Add focused identity and UI tests covering valid student/client registration, domain mismatch, required faculty, password policy, duplicate email, Keycloak role-assignment rollback, loading/success/error states, and absence of secrets in output. Assert the documented status and problem response shapes.” | US01-R1–R5; US01-AC1–AC7 |
| **ODD review:** “Review registration instrumentation for structured event names, safe correlation fields, bounded metric labels, Keycloak dependency readiness, `/actuator/health`, and absence of email/password/token data. Identify missing test assertions.” | US01-R4–R5; US01-AC4–AC7 |
