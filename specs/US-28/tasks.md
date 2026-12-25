# Tasks — US-28 (`UT-122`)

- [ ] **T-28.1 (UI/UX):** Design the "Change photo" and "Remove photo" actions in the "My profile" screen, with the preview, the size and type error messages, and the Android gallery/camera picker.
- [ ] **T-28.2 (Architect + DevOps):** Create the media S3 bucket (or `avatars/` prefix) for QA and PROD, allow `s3:PutObject` and `s3:DeleteObject` for the EC2 instance role, and add `MEDIA_S3_BUCKET` and `MEDIA_PUBLIC_BASE_URL` to the server `.env`.
- [ ] **T-28.3 (Back-end):** Add `AvatarStoragePort` and `S3AvatarStorageAdapter` (AWS SDK v2, default credentials chain, key `avatars/{userId}/{uuid}`).
- [ ] **T-28.4 (Back-end):** Implement `POST /api/v1/users/me/avatar` and `DELETE /api/v1/users/me/avatar` with magic-byte type validation, the 2 MB limit (`400 VALIDATION_ERROR`), `401` for unauthenticated requests and `503` when S3 is unavailable; document both in OpenAPI (`NFR-27`).
- [ ] **T-28.5 (Back-end):** Add unit and controller tests for valid upload, wrong type, oversized file, removal and missing JWT.
- [ ] **T-28.6 (Front-end):** Add `uploadAvatar` and `removeAvatar` to `api/profileApi.ts` and the TanStack Query mutations in `hooks/useMyProfile.ts`, updating the cached profile and the navigation bar.
- [ ] **T-28.7 (Front-end):** Connect the WebAssembly compressor (`UT-183`, max 512 × 512 px) before the upload, with the fallback for files of 2 MB or less.
- [ ] **T-28.8 (Front-end):** Add the "Change photo" and "Remove photo" UI to `ProfileForm.tsx` with accessible labels and `alt` text (`UT-159`).
- [ ] **T-28.9 (QA):** Verify AC1–AC6 on QA in the web, desktop and Android builds and run a Lighthouse accessibility check of "My profile".