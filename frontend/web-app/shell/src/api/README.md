# api (Model — MVVM)

Services that call the back-end through the API Gateway.

| File | Description |
|---|---|
| `authApi.ts` | `registerStudent()` for the student sign-up endpoint (UT-87). Throws `DuplicateEmailError` when the email is already registered. Connected to `POST /api/v1/auth/register`. |
| `authApi.ts` (login) | `login()` and `logout()` for UT-90. **Mocked** until the Keycloak login (UT-91) is ready: demo accounts `student@uce.edu.ec` and `client@gmail.com` with password `Uce12345`. Throws `InvalidCredentialsError` for wrong credentials. |
