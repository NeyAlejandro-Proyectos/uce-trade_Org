# api (Model — MVVM)

Services that call the back-end through the API Gateway.

| File | Description |
|---|---|
| `authApi.ts` | `registerStudent()` for the student sign-up endpoint (UT-87). Throws `DuplicateEmailError` when the email is already registered. The connection to the real endpoint is in PR #12. |
| `authApi.ts` | `registerStudent()` (UT-87) and `registerClient()` (UT-89) call `POST /api/v1/auth/register` with `accountType` `STUDENT` or `CLIENT`. Translate RFC 7807 errors: 409 → `DuplicateEmailError`, 400 → `ValidationError` with field errors. The API URL comes from `VITE_API_URL` in desktop and Android builds. |