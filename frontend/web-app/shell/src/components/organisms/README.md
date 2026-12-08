# organisms

Complete, self-contained UI sections composed of molecules and atoms.

| Component | Description |
|---|---|
| `StudentSignUpForm.tsx` | Student sign-up form (UT-86): full name, `@uce.edu.ec` email, faculty, password and password confirmation. Uses the `useStudentSignUp` ViewModel and shows success or error messages. Its *Log in* link opens the login screen. |
| `ClientSignUpForm.tsx` | Client sign-up form (UT-88): full name, email (any valid domain), password and password confirmation. Uses the `useClientSignUp` ViewModel and shows success or error messages. |
| `ProfileForm.tsx` | Profile form (UT-97) with two cards: **Public profile** (display name, faculty for students, about me, photo URL) and **Private information** (read-only email, phone). Cancel resets the form. |

Stories: `src/storybook/organisms/`.