# hooks (ViewModel — MVVM)

Custom React hooks that hold the presentation logic and UI state, so components only render.

| Hook | Description |
|---|---|
| `useStudentSignUp.ts` | Creates the sign-up form with React Hook Form + Zod, calls `registerStudent` and maps errors (duplicate email, unexpected error) to form messages. |
| `useSessionStore.ts` | Global Zustand store for the session (UT-116): `user`, `accessToken`, `login(user, token)` and `logout()`. Kept in memory. Used by every screen that needs the logged-in user. |