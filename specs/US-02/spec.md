# US-02 — Publish and manage a venture

## User story

As a UCE student entrepreneur, I want to create and manage my venture listing so that clients can discover the products or services I offer.

## Requirements

- **US02-R1 (FR-05):** An authenticated `UCE_STUDENT` can create a venture with validated required listing data.
- **US02-R2 (FR-06):** An owner can view and update their own ventures.
- **US02-R3 (FR-07):** An owner can delete their own venture; unauthorized users cannot mutate it.
- **US02-R4 (NFR-21):** Venture images are validated/compressed on the client where supported and stored through the configured object-storage integration; the listing stores references, not image binaries.
- **US02-R5 (NFR-05):** Meaningful listing and moderation state changes are auditable.

## Endpoint and UI touchpoints

- **Documented Postman contract (implementation must be verified):** `GET /api/v1/ventures/me`, `POST /api/v1/ventures`, `GET /api/v1/ventures/{ventureId}`, `PUT /api/v1/ventures/{ventureId}`, `DELETE /api/v1/ventures/{ventureId}`, and `POST /api/v1/ventures/{ventureId}/images`.
- **UI:** `frontend/web-app/mf-seller/` for seller listing/editor/dashboard; `frontend/web-app/wasm-image-compressor/` for image preprocessing; marketplace detail/catalog surfaces display approved public listings. Follow the microfrontend's `src/pages`, `hooks`, `api`, `model`, and Atomic Design structure.
- The current backend tree has the `ventures` module scaffold; the Postman collection is the route contract source to reconcile with controller implementation before delivery.

## Acceptance criteria

- **US02-AC1 (US02-R1):** Given an authenticated `UCE_STUDENT` submits valid required venture fields, when created, then the API returns `201 Created` with a stable venture ID and the seller sees the new listing in their own-ventures view.
- **US02-AC2 (US02-R1):** Given required fields are missing or invalid, when submitted, then the API returns `400` with field-level problem details and no venture is persisted.
- **US02-AC3 (US02-R2):** Given the owner requests their own ventures, when `GET /api/v1/ventures/me` succeeds, then only ventures owned by the authenticated student are returned.
- **US02-AC4 (US02-R2):** Given the owner updates a listing, when valid changes are submitted, then the API returns success and the updated values are reflected on refresh; attempts to update another user's listing return `403` or a privacy-preserving `404`.
- **US02-AC5 (US02-R3):** Given the owner deletes their own listing, when authorized, then it is no longer available to the owner and public catalog; deleting another user's listing is rejected.
- **US02-AC6 (US02-R4):** Given an image is uploaded, when its type or size violates configured limits, then it is rejected before persistence; accepted images are compressed when supported and the response persists only a safe object reference.
- **US02-AC7 (US02-R5):** Given a create/update/delete or moderation transition succeeds or fails, when operations are observed, then a safe structured event and corresponding metrics are emitted without image bytes, secrets, or unnecessary personal data.
- **US02-AC8:** Given the API is healthy, `GET /actuator/health` returns `200` with status `UP`; required persistence/object-storage dependencies are represented in readiness according to their role.
