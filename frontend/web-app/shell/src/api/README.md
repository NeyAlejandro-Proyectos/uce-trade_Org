# api (Model — MVVM)

Services that call the back-end through the API Gateway.

| File | Description |
|---|---|
| `authApi.ts` | `registerStudent()` (UT-87) and `registerClient()` (UT-89) call `POST /api/v1/auth/register` with `accountType` `STUDENT` or `CLIENT`. Translate RFC 7807 errors: 409 → `DuplicateEmailError`, 400 → `ValidationError` with field errors. The API URL comes from `VITE_API_URL` in desktop and Android builds. |
| `authApi.ts` (login) | `login()` and `logout()` for UT-90. `login()` returns the user and the access token that are saved in the session store. **Mocked** until the Keycloak login (UT-91) is ready: demo accounts `student@uce.edu.ec` and `client@gmail.com` with password `Uce12345`. Throws `InvalidCredentialsError` for wrong credentials. |
