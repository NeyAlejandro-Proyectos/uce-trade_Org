# model (Model — MVVM)

TypeScript types and **Zod** validation schemas.

| File | Description |
|---|---|
| `studentSignUp.ts` | `studentSignUpSchema` and `StudentSignUp` type. Rules: full name 2–100 characters, email must end in `@uce.edu.ec`, faculty required, password with at least 8 characters, one uppercase letter, one lowercase letter and one number, and both passwords must match. |
| `login.ts` | `loginSchema` (valid email, password required), `Login` type and `Session` type (email, full name, role). |
