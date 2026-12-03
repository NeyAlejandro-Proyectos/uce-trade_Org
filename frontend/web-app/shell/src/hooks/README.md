# hooks (ViewModel — MVVM)

Custom React hooks that hold the presentation logic and UI state, so components only render.

| Hook | Description |
|---|---|
| `useStudentSignUp.ts` | Creates the sign-up form with React Hook Form + Zod, calls `registerStudent` and maps errors (duplicate email, unexpected error) to form messages. |
| `useLogin.ts` | Login form with React Hook Form + Zod; calls `login()` and returns the session on success. |
| `useSession.ts` | Keeps the signed-in user in memory and exposes `logout()`. |
