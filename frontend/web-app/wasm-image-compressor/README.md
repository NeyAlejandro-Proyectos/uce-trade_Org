# WebAssembly Image Compressor (`frontend/web-app/wasm-image-compressor`)

Client-side Rust/WebAssembly (`.wasm`) module (`NFR-21`, `UT-183`) that resizes and compresses user avatars and venture gallery images directly in the browser before upload.

> **Scope note:** This module is responsible **only** for client-side resizing and JPEG compression. Upload transport belongs in the consuming feature stories — for example, user avatar uploads live in `UT-122` via `POST /api/v1/users/me/avatar`.

## Architecture

```text
frontend/web-app/
├── wasm-image-compressor/
│   ├── Cargo.toml                 # Pure-Rust crate (cdylib + rlib), image 0.25 (no default features), wasm-bindgen 0.2
│   └── src/lib.rs                 # compress_image_bytes() + wasm-bindgen compress_image() entrypoint
└── shell/
    ├── src/utils/imageCompressor.ts   # Lazy-loading typed TS wrapper with cached promise & size-limited fallback
    ├── src/api/mediaApi.ts            # Pure client-side compressMediaImage() helper (no upload/fetch calls)
    ├── public/wasm/                   # Git-ignored build copy populated by CI before Vite build
    └── dist/wasm/                     # Final bundled assets shipped to Web (S3), Desktop (Tauri), and Mobile (Capacitor)
```

### Compression Pipeline (`src/lib.rs`)
1. Decodes input bytes (JPEG, PNG, WebP, GIF, BMP) using pure-Rust `image` decoders (`default-features = false` avoids threads/C toolchains on `wasm32-unknown-unknown`).
2. Resizes proportionally with `Lanczos3` to at most `max_width` pixels wide (default `1600`).
3. Flattens images with an alpha channel onto a solid white RGB background so transparent PNG/WebP logos and avatars do not turn black in JPEG.
4. Iteratively encodes as JPEG starting at quality `85` down to `20` (step `10`) until output size is strictly below `max_bytes` (default `500,000` bytes).
5. If still above `max_bytes` at quality `20`, performs up to 4 downscale passes (80% per pass, never below `240px` wide).

## Build Steps

### CI / CD (Automated)
The following GitHub Actions workflows install `wasm32-unknown-unknown` + `wasm-pack`, build `pkg/`, copy the generated `.js` and `.wasm` files into `frontend/web-app/shell/public/wasm/`, run the frontend build, and assert non-empty outputs in `frontend/web-app/shell/dist/wasm/`:
- `.github/workflows/ci.yml`
- `.github/workflows/reusable-deploy.yml` (Web / S3)
- `.github/workflows/reusable-android.yml` (Capacitor Android APK)
- `.github/workflows/reusable-desktop.yml` (Tauri Windows installer)

### Local Build (Optional)
You do **not** need Rust/MSVC/`link.exe` installed locally to run the shell lint, unit tests, typecheck, or Vite build — the TypeScript wrapper dynamically imports the module at runtime with `/* @vite-ignore */`.

To build the `.wasm` artifact locally (requires Rust with `wasm32-unknown-unknown` and `wasm-pack`; on Windows this requires Visual Studio C++ Build Tools / `link.exe`):

```bash
rustup target add wasm32-unknown-unknown
wasm-pack build frontend/web-app/wasm-image-compressor --target web --release --out-dir pkg
mkdir -p frontend/web-app/shell/public/wasm
cp frontend/web-app/wasm-image-compressor/pkg/wasm_image_compressor.js \
   frontend/web-app/wasm-image-compressor/pkg/wasm_image_compressor_bg.wasm \
   frontend/web-app/shell/public/wasm/
```

Run shell unit tests and checks:

```bash
npm run lint -w @uce-trade/shell
npm run test -w @uce-trade/shell
npx -w @uce-trade/shell tsc --noEmit
npm run build -w @uce-trade/shell
```

## Lazy TypeScript Wrapper Usage

```ts
import { compressImage } from '../utils/imageCompressor';
// or via the shared client-side helper:
import { compressMediaImage } from '../api/mediaApi';

const result = await compressMediaImage(file, {
    maxWidth: 1600,          // default: 1600 px
    maxBytes: 500_000,       // default: 500,000 bytes (<500 KB)
    maxFallbackBytes: 5 * 1024 * 1024, // default: 5 MB when Wasm is unavailable
});

// result = { file: File, usedWasm: boolean, originalBytes: number, outputBytes: number }
```

- `loadImageCompressor()` lazily imports `${import.meta.env.BASE_URL}wasm/wasm_image_compressor.js`, initializes it once, and caches the in-flight/resolved promise across calls.
- `resetImageCompressorCache()` clears the cached promise (intended for unit tests).
- When `usedWasm` is `true`, the returned `File` has `type: 'image/jpeg'` and a `.jpg` extension.

## Fallback Rules

| Condition | Behavior |
| --- | --- |
| Wasm module fails to load (missing asset, network/CSP error) | Clears the cached promise so later calls can retry. Returns original `File` with `usedWasm: false` if `file.size <= maxFallbackBytes`; otherwise throws `ImageTooLargeError`. |
| Wasm compression throws at runtime (corrupt/unsupported image bytes) | Logs a warning and applies the same `maxFallbackBytes` check: returns original `File` with `usedWasm: false`, or throws `ImageTooLargeError`. |
| Local dev/test without `public/wasm/` built | Vite build succeeds (runtime `/* @vite-ignore */` import); browser falls back per the rules above unless the `.wasm` files are copied into `public/wasm/`. |

## Limitations

- Output format is always JPEG (no WebP/AVIF encoder yet).
- Alpha transparency is composited onto solid white rather than preserved.
- Runs single-threaded on the main thread (no `rayon`/Web Worker offloading yet); very large images may briefly block UI rendering.
- Does not yet apply EXIF orientation auto-rotation before resizing.
- Windows local compilation of Rust requires MSVC build tools (`link.exe`); Linux CI builds the artifact without requiring local MSVC setup.

## Confluence Benchmark Template (Copy & Paste)

> Replace the `<TBD>` cells with actual measured values once a CI build or local `wasm-pack` release artifact is run against a representative ~5 MB photograph.

```markdown
### UT-183 / NFR-21 — Wasm Image Compressor Benchmark (~5 MB Photo)

- **Module:** `frontend/web-app/wasm-image-compressor` (`wasm-pack build --target web --release`)
- **Defaults:** `maxWidth = 1600 px`, `maxBytes = 500,000 bytes`, JPEG quality `85 → 20` (step `10`)
- **Test Runner / Browser:** `<TBD — e.g. Chrome 13x on Ubuntu/Windows, Android WebView, Tauri WebView2>`
- **Artifact Build Commit / CI Run:** `<TBD — link to GitHub Actions run>`

| Metric | Original Input | Wasm Output | Delta / Result |
| --- | ---: | ---: | ---: |
| File name & format | `<TBD — e.g. sample.jpg / sample.png>` | `<TBD — sample.jpg>` | JPEG |
| Dimensions (px) | `<TBD — e.g. 4000 × 3000>` | `<TBD — e.g. 1600 × 1200>` | `<TBD — % pixel reduction>` |
| File size (bytes / KB) | `<TBD — ~5,000 KB>` | `<TBD — < 500 KB>` | `<TBD — % size reduction>` |
| Final JPEG quality used | N/A | `<TBD — 85..20>` | `<TBD — downscale passes>` |
| Compression time (ms) | N/A | `<TBD — ms>` | Main thread |
| `.wasm` binary size (gzip) | N/A | `<TBD — KB raw / KB gzip>` | Lazy-loaded once |
| Meets NFR-21 target (<500 KB)? | No | `<TBD — Yes / No>` | `<TBD — notes>` |
```
