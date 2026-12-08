# hooks (ViewModel — MVVM)

Custom React hooks that hold the presentation logic and UI state, so components only render.

| Hook | Description |
|---|---|
| `useStudentSignUp.ts` | Creates the sign-up form with React Hook Form + Zod, calls `registerStudent` and maps errors (duplicate email, unexpected error) to form messages. |
| `useClientSignUp.ts` | Creates the client sign-up form with React Hook Form + Zod, calls `registerClient` and maps errors (409 duplicate email under Email, 400 field errors under each field, unexpected error) to form messages. |
| `useSessionStore.ts` | Global Zustand store for the session (UT-116): `user`, `accessToken`, `login(user, token)` and `logout()`. Kept in memory. Used by every screen that needs the logged-in user. |
| `useLogin.ts` | Login form with React Hook Form + Zod (UT-90); calls `login()` and saves the user and token in `useSessionStore`. |
| `useLogout.ts` | Calls `logout()` and always clears `useSessionStore`, so the app returns to the login screen (UT-90). |
| `useMyProfile.ts` | Loads the profile with TanStack Query (`['users','me']`), fills the form with React Hook Form + Zod, saves it with `useMutation` and maps 400 errors to each field. Returns `isStudent` to show the student-only fields. |
