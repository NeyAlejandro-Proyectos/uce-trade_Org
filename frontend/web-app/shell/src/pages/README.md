# pages (View — MVVM)

Route-level screens that combine organisms with ViewModel hooks (`hooks/`).

| Page | Description |
|---|---|
| Page | Description |
|---|---|
| `StudentSignUpPage.tsx` | Sign-up screen. The account type selector switches between the student form (`StudentSignUpForm`) and the client form (`ClientSignUpForm`). |
| `LoginPage.tsx` | Login screen (UT-90, UT-24). This is the first screen of the app. Shows `sessionError` when the session could not be started after the Keycloak login. |
| `HomePage.tsx` | Temporary home shown after login, with the user card from the session store, the **My profile** button that opens `ProfilePage` and the Log out button, until the marketplace screens exist. |
| `ProfilePage.tsx` | Profile screen (UT-97) for students and clients. Uses `useMyProfile`, shows loading, error and success messages around `ProfileForm`, and a **← Back** button (`onBack`) that returns to the home. |