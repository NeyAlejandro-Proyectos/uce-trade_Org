# US-04 — AI prompts and traceability

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect the interactions module, venture-detail UI, and Postman comment/review requests. Define public reads, authenticated client comment/review writes, validation, ownership, eligibility, and safe rendering. Explicitly flag the missing documented review-create route and product decisions; do not conflate feedback with WebSocket chat.” | US04-R1–R5; US04-AC1–AC7 |
| **Implementation:** “Implement feedback use cases and adapters in the existing interactions hexagonal module. Derive author identity from the validated Keycloak principal, enforce eligibility and ownership server-side, use a versioned migration, and return only public author fields. Add a separately approved review-create route.” | US04-R1–R5; US04-AC2–AC6 |
| **Frontend:** “Add comment/review views and forms to the marketplace venture detail screen using the existing MVVM/Atomic Design conventions. Handle empty/loading/submitted/validation/unauthorized/error states and render user text safely; do not implement a chat conversation.” | US04-R1–R3, US04-R5; US04-AC1–AC4, US04-AC6 |
| **Testing/ODD:** “Test valid and invalid comments/reviews, rating boundaries, duplicate/ineligible submissions, missing role, cross-user mutation, private-field filtering, and markup safety. Assert audit events, safe structured logs, bounded-cardinality metrics, and `/actuator/health` behavior.” | US04-R1–R5; US04-AC1–AC7 |
