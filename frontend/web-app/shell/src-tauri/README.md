# src-tauri (Desktop app — Tauri 2)

Wraps the shell web build in a native desktop window (UT-95). The desktop app shows exactly the same React screens as the web version.

| Setting | Value |
|---|---|
| Product name | UCE Trade |
| Identifier | `ec.edu.uce.trade` |
| Window | 1280 × 832, resizable |
| Dev URL | `http://localhost:5173` (Vite) |
| Build output used | `../dist` |

## Requirements

- Node.js 20+
- [Rust](https://www.rust-lang.org/tools/install) (stable toolchain)
- Windows: Microsoft C++ Build Tools and WebView2

## Commands

Run them from `frontend/web-app/shell`:

```bash
# Open the desktop app in development mode
npx tauri dev

# Build the installer (.msi and .exe)
npx tauri build
```

The installers are written to `src-tauri/target/release/bundle/`.

## CI/CD

The workflow `.github/workflows/desktop.yml` builds the Windows installer on every push to `test` (QA) and `main` (production) and uploads it as an artifact.

## Folder structure

```
src-tauri/
├── capabilities/   # Permissions granted to the app
├── icons/          # App icons for every platform
├── src/            # Rust entry point (main.rs, lib.rs)
├── Cargo.toml      # Rust dependencies
└── tauri.conf.json # App configuration
```
