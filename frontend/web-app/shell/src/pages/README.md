# pages (View — MVVM)

Route-level screens that combine organisms with ViewModel hooks (`hooks/`).

| Page | Description |
|---|---|
| `StudentSignUpPage.tsx` | Sign-up screen. Shows the student form and switches to the client option with the account type selector. The client form (UT-88) is still pending. |
| `ProfilePage.tsx` | Profile screen (UT-97) for students and clients. Uses `useMyProfile` and shows loading, error and success messages around `ProfileForm`. |