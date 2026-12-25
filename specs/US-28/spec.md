# US-28: Upload Profile Photo

- **Jira ID:** `UT-122`
- **Sprint:** 6
- **Story Points:** 3
- **Requirements Covered:** `FR-04` (profile)
- **Depends on:** `US-04` (`UT-25`, profile endpoints), `UT-183` (WebAssembly image compressor)
- **Related NFRs:** `NFR-01` (OIDC/JWT auth), `NFR-05` (Audit), `NFR-19` (English documentation), `NFR-21` (WebAssembly image compression), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs), `NFR-29` (Frontend state & query conventions)

## User Story
As an **authenticated user (Student or Client)**, I want to **upload a profile photo from my device**, so that **I do not need to paste an image URL**.

## Business Rules
1. Only authenticated users can upload a photo, and only for their own profile (`/api/v1/users/me`).
2. The browser compresses and resizes the image with the WebAssembly compressor (`NFR-21`, `UT-183`) before uploading it: maximum 512 × 512 px, output JPEG or WebP.
3. Accepted input formats are JPEG, PNG and WebP. The server checks the real file type (magic bytes), not only the file extension or the `Content-Type` header.
4. The uploaded file must not exceed **2 MB** after compression; larger files are rejected with `400 VALIDATION_ERROR`.
5. The image is stored in object storage (AWS S3); PostgreSQL stores only its URL in `avatar_url` (`US04-R4`). No binary data is stored in the database.
6. Uploading a new photo replaces the previous `avatar_url`. Removing the photo sets `avatar_url` to `null` and the UI shows the user's initials.
7. Pasting an `https://` URL (current behavior from `US-04`) remains available as a fallback.

## Acceptance Criteria (Given / When / Then)

### AC1: Upload a valid photo
- **Given** an authenticated user on the "My profile" screen
- **When** they choose a JPEG, PNG or WebP image from their device and confirm
- **Then** the image is compressed in the browser, uploaded via `POST /api/v1/users/me/avatar` (`200 OK`), `avatar_url` is updated, and the new photo is shown in the profile and in the navigation bar without reloading the page.

### AC2: Compression before upload (`NFR-21`)
- **Given** a user selects a large photo (for example 5 MB, 4000 × 3000 px)
- **When** the upload starts
- **Then** the request body sent to the API is at most 2 MB and the image is at most 512 × 512 px.

### AC3: Invalid file type (`400`)
- **Given** a user selects a file that is not a JPEG, PNG or WebP image (for example a PDF renamed to `.jpg`)
- **When** they try to upload it
- **Then** the UI shows an inline error and, if the request reaches the API, it returns `400 VALIDATION_ERROR` (`RFC 7807` `ProblemDetail`); `avatar_url` does not change.

### AC4: File too large (`400`)
- **Given** the compressed file is larger than 2 MB
- **When** it is uploaded
- **Then** the API returns `400 VALIDATION_ERROR` and the UI shows "The photo must be 2 MB or smaller".

### AC5: Remove the photo
- **Given** a user with a profile photo
- **When** they choose "Remove photo" and confirm
- **Then** `DELETE /api/v1/users/me/avatar` returns `204 No Content`, `avatar_url` becomes `null`, and the UI shows the user's initials.

### AC6: Unauthenticated request (`401`)
- **Given** a request without a valid Bearer JWT
- **When** `POST` or `DELETE /api/v1/users/me/avatar` is called
- **Then** the API returns `401 UNAUTHORIZED` and no file is stored.

## Edge Cases & Error Handling
- If the WebAssembly module cannot load, the UI falls back to uploading the original file only if it is already 2 MB or smaller; otherwise it shows an error and asks for a smaller photo.
- A storage failure (S3 unavailable) returns `503` (`ProblemDetail`) and keeps the previous `avatar_url`.
- Public profiles (`GET /api/v1/users/{userId}`) keep returning `avatarUrl` only, never the storage key.
- Uploads must work on the web, desktop (Tauri) and Android (Capacitor) builds; on Android the file picker uses the device gallery or camera.