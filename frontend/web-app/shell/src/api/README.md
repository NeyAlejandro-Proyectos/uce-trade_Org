# api (Model — MVVM)

Services that call the back-end through the API Gateway.

| File | Description |
|---|---|
| `authApi.ts` | `registerStudent()` (UT-87) and `registerClient()` (UT-89) call `POST /api/v1/auth/register` with `accountType` `STUDENT` or `CLIENT`. Translate RFC 7807 errors: 409 → `DuplicateEmailError`, 400 → `ValidationError` with field errors. The API URL comes from `VITE_API_URL` in desktop and Android builds. |
| `profileApi.ts` | `getMyProfile()` and `updateMyProfile()` for `GET/PUT /api/v1/users/me` (UT-96). Temporary in-memory mock until the endpoint is merged and the login (UT-90) provides a token. Always sends the 5 editable fields; empty text becomes `null`. The phone `0900000000` simulates a 400 error. |