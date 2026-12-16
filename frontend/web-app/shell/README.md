# shell (`frontend/web-app/shell`)

Module Federation **host application** of UCE Trade. It owns routing, Keycloak OIDC authentication, the global layout and the design tokens. The same React build runs on three platforms:

| Platform | Technology | Folder |
|---|---|---|
| Web | React + Vite | `src/` |
| Desktop (Windows) | Tauri 2 | `src-tauri/` |
| Mobile (Android) | Capacitor | `android/` (added in UT-94) |

## Tech stack

- **React 19** + **TypeScript** + **Vite**
- **MUI** (Material UI) with the institutional theme (`#0d2149`, `#efb034`, Nunito font)
- **React Hook Form** + **Zod** for forms and validation
- **TanStack Query** for server state (fetching and caching the API data)
- **Zustand** for global state (session)
- **Storybook** for documenting components in isolation
- **Tauri 2** for the desktop installer

## Architecture

Follows **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`:

| Layer | Folder | Example |
|---|---|---|
| View | `src/components/`, `src/pages/` | `StudentSignUpForm`, `ClientSignUpForm`, `LoginForm`, `UserMenu`, `ProfileForm`, `StudentSignUpPage`, `LoginPage`, `HomePage`, `ProfilePage` |
| ViewModel | `src/hooks/` | `useStudentSignUp`, `useClientSignUp`, `useLogin`, `useAuthBootstrap`, `useLogout`, `useSessionStore`, `useMyProfile` |
| Model | `src/api/`, `src/model/` | `authApi`, `profileApi`, `studentSignUpSchema`, `clientSignUpSchema`, `loginSchema`, `createProfileSchema` |

## Features implemented

| Jira | Feature | Status |
|---|---|---|
| UT-86 | Student sign-up screen with `@uce.edu.ec` validation and account type selector | Done |
| UT-86 | Connect the sign-up form to the register endpoint (UT-87) | Done |
| UT-95 | Desktop installer with Tauri | Done |
| UT-94 | Android APK with Capacitor | Done |
| UT-88 | Client sign-up screen | Done |
| UT-90 | Login and logout screens | Done |
| UT-24 | Keycloak login with Authorization Code + PKCE (email validated in the app, password on the Keycloak page) and session sync with the API | In review |
| UT-116 | Zustand session store | Done |
| UT-97 | User profile screen (view and edit public and private data) | Done |
| UT-25 | Connect the profile screen to `GET/PUT /api/v1/users/me` with the Keycloak token (depends on UT-24, PR #40) | In review |
| UT-99 | Student venture management screens (list with status badge, create/edit with live `FR-37` commission preview, delete dialog, resilient TanStack Query caching) | In review |

## Getting started

Requirements: **Node.js 20+** (run `npm install` once from the repository root).

```bash
# Web (http://localhost:5173)
npm run dev --workspace=@uce-trade/shell

# Production build (output in dist/)
npm run build --workspace=@uce-trade/shell

# Storybook (http://localhost:6006)
npm run storybook --workspace=@uce-trade/shell
```

### Environment variables

Copy `.env.example` to `.env.development` (it is not committed) and set where Keycloak and the API run:

| Variable | Local (Docker) | QA |
|---|---|---|
| `VITE_API_URL` | empty (Vite proxy to `localhost:8081`) | `https://44.216.126.72.nip.io` |
| `VITE_KEYCLOAK_URL` | `http://localhost:8080` | `https://44.216.126.72.nip.io/auth` |
| `VITE_KEYCLOAK_REALM` | `uce-trade` | `uce-trade` |
| `VITE_KEYCLOAK_CLIENT_ID` | `uce-trade-web` | `uce-trade-web` |

The login uses PKCE, which browsers only allow on `localhost` or HTTPS.

Desktop and mobile instructions are in [`src-tauri/README.md`](src-tauri/README.md) and in the `android/` folder.

## Folder structure

```
shell/
├── .storybook/      # Storybook configuration
├── src/
│   ├── api/         # Model: HTTP calls to the API Gateway
│   ├── components/  # View: atoms, molecules, organisms, templates
│   ├── config/      # Keycloak client and app configuration
│   ├── hooks/       # ViewModel: form state and presentation logic
│   ├── model/       # Model: Zod schemas and TypeScript types
│   ├── pages/       # View: route-level screens
│   ├── storybook/   # Component stories
│   ├── styles/      # MUI theme (theme.ts)
│   ├── App.tsx
│   └── main.tsx
├── src-tauri/       # Desktop app (Tauri 2)
├── index.html
├── .env.example     # Environment variables template
└── vite.config.ts
```
