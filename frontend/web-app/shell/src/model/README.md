# model (Model — MVVM)

TypeScript types and **Zod** validation schemas.

| File | Description |
|---|---|
| `studentSignUp.ts` | `studentSignUpSchema` and `StudentSignUp` type. Rules: full name 2–100 characters, email must end in `@uce.edu.ec`, faculty required, password with at least 8 characters, one uppercase letter, one lowercase letter and one number, and both passwords must match. |
| `clientSignUp.ts` | `clientSignUpSchema` and `ClientSignUp` type. Rules: full name 2–100 characters, any valid email (including `@uce.edu.ec`), no faculty, password with at least 8 characters, one uppercase letter, one lowercase letter and one number, and both passwords must match. |
| `session.ts` | `SessionUser` type (id, full name, email, role) and `UserRole` (`UCE_STUDENT`, `UCE_CLIENT`, `UCE_ADMIN`) used by the session store. |
| `login.ts` | `loginSchema` (valid email; the password is typed on the Keycloak page), `Login` type and `LoginResult` type (session user and access token returned after `POST /api/v1/auth/sync`). |
| `profile.ts` | `UserProfile` type (response of `GET /users/me`), `createProfileSchema(isStudent)` and `ProfileForm` type. Rules: full name 1–150 characters, faculty up to 150 and required only for students, bio up to 500, phone optional with 10 digits starting with `09`, photo URL optional starting with `https://` (max 500). |
