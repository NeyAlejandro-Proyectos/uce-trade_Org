# pages (View — MVVM)

Route-level screens that combine organisms with ViewModel hooks (`hooks/`).

| Page | Description |
|---|---|
| `StudentSignUpPage.tsx` | Sign-up screen. The account type selector switches between the student form (`StudentSignUpForm`) and the client form (`ClientSignUpForm`). |
| `ProfilePage.tsx` | Profile screen (UT-97) for students and clients. Uses `useMyProfile` and shows loading, error and success messages around `ProfileForm`. |
