# api (Model — MVVM)

Services that call the back-end through the API Gateway.

| File | Description |
|---|---|
| `authApi.ts` | `registerStudent()` for the student sign-up endpoint (UT-87). Throws `DuplicateEmailError` when the email is already registered. The connection to the real endpoint is in PR #12. |
