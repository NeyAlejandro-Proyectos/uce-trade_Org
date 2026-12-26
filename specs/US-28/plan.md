# Technical Plan — US-28 (`UT-122`)

## Scope & Alignment
- **Backend (`identity` module):** Add avatar upload and removal endpoints for the authenticated user, store the image in AWS S3 and save only its URL in `users.avatar_url` (`US04-R4`).
- **Frontend (`shell`):** Add a "Change photo" action to the "My profile" screen that compresses the image with the WebAssembly compressor (`UT-183`, `NFR-21`) and uploads it.
- **Infrastructure:** One S3 bucket (or prefix) per environment for user media, written by the API through the EC2 instance role (same approach as the S3 sync in `UT-151`, no access keys).

## Design Decision
The browser sends the compressed file to the API (`multipart/form-data`), and the API writes it to S3 with the instance role.
- Keeps AWS credentials and the bucket policy on the server only.
- Reuses the existing JWT authentication and `ProblemDetail` error handling.
- Works through the Nginx gateway on the course domains (`/api/`) without opening the bucket to browser uploads.
- The 2 MB limit keeps uploads small enough for the instructor's Cloudflare `/api` rate limit and the gateway.

Alternative considered: S3 pre-signed `PUT` URLs. Rejected for now because they need bucket CORS rules per environment and a second request to confirm the upload.

## Backend Design (`backend/uce-trade-api`)
- **Endpoints (`identity/adapters/in/web/UserController.java`):**
    - `POST /api/v1/users/me/avatar` — `multipart/form-data` with field `file`; returns `200 OK` with the updated `MyProfileResponse`.
    - `DELETE /api/v1/users/me/avatar` — sets `avatar_url` to `null`; returns `204 No Content`.
- **Application layer (`identity/application`):**
    - `UploadAvatarUseCase` / `UploadAvatarService` and `RemoveAvatarUseCase` / `RemoveAvatarService`.
    - New outbound port `AvatarStoragePort` with `store(userId, bytes, contentType)` returning the public URL, and `delete(url)`.
- **Outbound adapter (`identity/adapters/out/storage`):** `S3AvatarStorageAdapter` using the AWS SDK v2 `S3Client` with the default credentials chain (EC2 instance role).
    - Object key: `avatars/{userId}/{uuid}.{jpg|webp}`.
    - Bucket and public base URL from environment variables: `MEDIA_S3_BUCKET`, `MEDIA_PUBLIC_BASE_URL`.
    - The previous object is deleted after the new URL is saved.
- **Validation:** content type detected from magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`); maximum 2 MB (`spring.servlet.multipart.max-file-size=2MB`). Errors: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `503` when S3 is unavailable.
- **Database:** no migration needed; `avatar_url` already exists (`V2__add_profile_and_audit_columns_to_users.sql`). The update keeps the audit columns (`NFR-05`).
- **Security (`SecurityConfig.java`):** both endpoints require an authenticated user; public profiles keep returning `avatarUrl` only.

## Frontend Design (`frontend/web-app/shell`)
- **`components/organisms/ProfileForm.tsx`:** "Change photo" and "Remove photo" buttons next to the avatar, a hidden `<input type="file" accept="image/jpeg,image/png,image/webp">`, and a preview before confirming.
- **Compression:** call the WebAssembly compressor (`UT-183`) with maximum 512 × 512 px; if the module cannot load, upload the original file only when it is 2 MB or smaller.
- **`api/profileApi.ts`:** `uploadAvatar(file)` (`FormData`) and `removeAvatar()`.
- **`hooks/useMyProfile.ts`:** TanStack Query mutations that update the cached profile and the session user so the new photo appears in the navigation bar without reloading.
- **Accessibility (`UT-159`):** the file input has a visible label, the avatar image has `alt` text with the user's name, and errors are announced next to the field.
- **Android (Capacitor):** the standard file input opens the gallery or camera; no extra plugin is required.

## Verification Plan
- Backend unit tests for the services (valid upload, wrong type, oversized file, removal) with a fake `AvatarStoragePort`.
- Controller tests for `200`, `204`, `400` and `401` with `ProblemDetail` bodies.
- Frontend unit tests for the profile API functions and the size check.
- Manual verification on QA (web, desktop and Android) and a Lighthouse accessibility check of "My profile".