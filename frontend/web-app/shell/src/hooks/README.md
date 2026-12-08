# hooks (ViewModel — MVVM)

Custom React hooks that hold the presentation logic and UI state, so components only render.

| Hook | Description |
|---|---|
| `useStudentSignUp.ts` | Creates the sign-up form with React Hook Form + Zod, calls `registerStudent` and maps errors (duplicate email, unexpected error) to form messages. |
| `useClientSignUp.ts` | Creates the client sign-up form with React Hook Form + Zod, calls `registerClient` and maps errors (409 duplicate email under Email, 400 field errors under each field, unexpected error) to form messages. |
| `useMyProfile.ts` | Loads the profile with TanStack Query (`['users','me']`), fills the form with React Hook Form + Zod, saves it with `useMutation` and maps 400 errors to each field. Returns `isStudent` to show the student-only fields. |