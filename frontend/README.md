# Frontend Layer (`frontend/`)

This directory houses the front-end applications for **UCE Trade**, built in compliance with **TC-02**, **FR-31**, **FR-36**, **NFR-06**, **NFR-14–NFR-16**, **NFR-20**, **NFR-21**, and **NFR-29**:

- **`landing/` (`M11`):** Astro Jamstack informative landing page connected to **Contentful** Headless CMS (`FR-31`, `NFR-06`, `UT-13`).
- **`web-app/`:** React 19 + Vite PWA using **Module Federation Micro-Frontends** (`NFR-20`), **MVVM** (`NFR-29`), **Atomic Design** inside `src/components/`, and a client-side **WebAssembly** image compressor (`NFR-21`), packaged for Web first, Desktop via Tauri second, and Mobile via Capacitor third (`FR-36`):
  - `shell/` — Host application (navigation, Keycloak OIDC auth, routing, global design tokens)
  - `mf-marketplace/` — Marketplace & catalog discovery micro-frontend
  - `mf-chat/` — Real-time chat & notifications micro-frontend
  - `mf-seller/` — Student entrepreneur / seller dashboard micro-frontend
  - `mf-admin/` — Platform administration & moderation micro-frontend
  - `wasm-image-compressor/` — WebAssembly (`.wasm`) client-side image compression module
