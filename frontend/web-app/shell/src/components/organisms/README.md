# organisms

Complete, self-contained UI sections composed of molecules and atoms.

| Component | Description |
|---|---|
| `StudentSignUpForm.tsx` | Student sign-up form (UT-86): full name, `@uce.edu.ec` email, faculty, password and password confirmation. Uses the `useStudentSignUp` ViewModel and shows success or error messages. Its *Log in* link opens the login screen. |
| `LoginForm.tsx` | Login form (UT-90): email and password. Uses the `useLogin` ViewModel, shows "Incorrect email or password" and clears only the password on failure. Its *Sign up* link opens the sign-up screen. |
| `UserMenu.tsx` | Signed-in card (UT-90): user name, email and role, and the **Log out** button. |

Stories: `src/storybook/organisms/`.
