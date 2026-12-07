# US-04 — Leave feedback on a venture

## User story

As a marketplace client, I want to comment on and review a venture so that I can ask questions and share feedback with other buyers.

## Requirements

- **US04-R1 (FR-12):** An authenticated client can submit a comment for a venture.
- **US04-R2 (FR-13):** A visitor can read public comments and reviews for a venture.
- **US04-R3 (FR-14):** An eligible client can submit a review with a valid rating and optional text; a user cannot review a venture they are not eligible to review.
- **US04-R4 (NFR-05):** Feedback creates an auditable event and is protected from unauthorized modification.
- **US04-R5:** User-generated content is validated, safely rendered, and never used to disclose private account data.

## Endpoint and UI touchpoints

- **Documented Postman contract:** `GET /api/v1/ventures/{ventureId}/comments`, `POST /api/v1/ventures/{ventureId}/comments`, and `GET /api/v1/ventures/{ventureId}/reviews`. The current collection does not document a review-submission route; define and approve its method/path/status contract before implementation.
- **UI:** `frontend/web-app/mf-marketplace/` venture detail and feedback components; authenticated session/context is provided by `frontend/web-app/shell/`. Related interaction capabilities belong to backend `interactions` and the `mf-chat` microfrontend where messaging is in scope.
- Comments/reviews are distinct from real-time chat. This story does not add a conversation or WebSocket flow.

## Acceptance criteria

- **US04-AC1 (US04-R2):** Given a venture has public feedback, when a visitor opens its detail page, then comments and reviews load with their public content and no private account fields.
- **US04-AC2 (US04-R1):** Given an authenticated `UCE_CLIENT` submits a valid comment, when the API accepts it, then it is persisted against the venture and returned/rendered once; unauthenticated submission returns `401`.
- **US04-AC3 (US04-R3):** Given an eligible authenticated client submits a rating within the agreed supported range and valid optional text, when accepted, then the API returns success and the review is displayed on refresh.
- **US04-AC4 (US04-R3, US04-R5):** Given an invalid rating, empty required content, oversized content, or ineligible/duplicate review, when submitted, then the API rejects it with a documented `400` or `409` problem response and persists no feedback.
- **US04-AC5 (US04-R4):** Given a user attempts to edit/delete another user's feedback, when the request is made, then it is denied (`403` or privacy-preserving `404`) and no data changes.
- **US04-AC6 (US04-R5):** Given feedback contains markup/script-like input, when rendered, then it is encoded/sanitized and cannot execute as active content.
- **US04-AC7:** Given feedback services are deployed, `GET /actuator/health` returns `200`/`UP`; datastore and any required moderation dependency failures are visible in sanitized readiness/telemetry.
