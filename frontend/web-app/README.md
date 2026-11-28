# React Web App — Micro-Frontends & WASM (`frontend/web-app`)

Single responsive React 19 + Vite PWA ecosystem for **UCE Trade** (`TC-02`, `FR-36`, `NFR-20`, `NFR-21`, `NFR-29`), packaged for Web, Desktop (Tauri), and Mobile (Capacitor).

## Micro-Frontend Structure

- **`shell/`**: Host application handling top-level layout, Keycloak OIDC session, routing, and Module Federation orchestration.
- **`mf-marketplace/`**: Catalog browsing, predictive/semantic search, venture detail, and checkout micro-frontend.
- **`mf-chat/`**: Real-time buyer–seller chat (WebSocket + STOMP) and notifications inbox micro-frontend.
- **`mf-seller/`**: Student entrepreneur portal for venture publishing, orders, and earnings analytics.
- **`mf-admin/`**: Moderation, commission configuration, and audit dashboards for `UCE_ADMIN`.
- **`wasm-image-compressor/`**: Client-side WebAssembly (`.wasm`) module compressing venture images and avatars before S3 upload (`NFR-21`).

## Standard `src/` Structure (MVVM + Atomic Design)

Each of the 5 apps (`shell`, `mf-marketplace`, `mf-chat`, `mf-seller`, `mf-admin`) follows the same `src/` folder layout:

- `config/` — Environment, Module Federation, and app-level configuration
- `components/` *(View — MVVM)* — UI components organized with **Atomic Design** (`atoms/`, `molecules/`, `organisms/`, `templates/`)
- `pages/` *(View — MVVM)* — Route-level views composed from templates and hooks
- `hooks/` *(ViewModel — MVVM)* — Custom React hooks, TanStack Query, and presentation state
- `api/` *(Model — MVVM)* — HTTP/GraphQL/WebSocket client services
- `model/` *(Model — MVVM)* — TypeScript domain interfaces, DTOs, and types
- `assets/` — Static images, icons, and media assets
- `test/` — Unit, integration, and component tests
- `storybook/` — Storybook configuration and component stories
- `modules/` — Feature-specific sub-modules
- `utils/` — Pure helper functions and formatters
- `styles/` — Global stylesheets, Tailwind CSS, and theme definitions
