# US-04 — Implementation tasks

- [ ] Confirm comment/review product rules: allowed rating range, required/optional text, text limits, duplicate policy, eligibility/purchase rule, moderation workflow, and response visibility.
- [ ] Reconcile the `interactions` module with existing Postman comment/review routes; define and approve a review-create endpoint before coding.
- [ ] Implement comment and review use cases, validation, persistence adapters, and public response DTOs within the hexagonal module boundaries.
- [ ] Enforce role, identity, eligibility, and author ownership on the backend; do not trust author identity supplied by the UI.
- [ ] Add an ordered schema migration for feedback data and document any moderation/publishing state transition.
- [ ] Build the venture-detail feedback UI in `mf-marketplace` with loading, empty, submitted, validation, unauthorized, and service-error states.
- [ ] Safely render user text; test markup/script-like payloads and ensure public DTOs omit private profile fields.
- [ ] Add domain/use-case, API integration/authorization, persistence, and UI tests for valid, invalid, duplicate/ineligible, and cross-user cases.
- [ ] Add audit events, request/failure/latency metrics, and sanitized datastore/readiness health reporting.
- [ ] Update OpenAPI/Postman collection and run backend Maven tests, relevant frontend tasks, and applicable migration/Compose checks.
