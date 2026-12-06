# api (Model — MVVM)

Services that call the back-end through the API Gateway.

| File | Description |
|---|---|
| `authApi.ts` | `registerStudent()` for the student sign-up endpoint (UT-87). Throws `DuplicateEmailError` when the email is already registered. The connection to the real endpoint is in PR #12. |
| `profileApi.ts` | `getMyProfile()` and `updateMyProfile()` for `GET/PUT /api/v1/users/me` (UT-96). Temporary in-memory mock until the endpoint is merged and the login (UT-90) provides a token. Always sends the 5 editable fields; empty text becomes `null`. The phone `0900000000` simulates a 400 error. |