# US-04 — Technical plan

## Design

1. Implement feedback in the backend `interactions` module, keeping eligibility, ownership, and rating invariants in domain/application code. Use MVC adapters under `adapters/in/web/` and persistence adapters under `adapters/out/`.
2. Preserve the documented comments/reviews read and comment-create routes. Agree on a review-create route and response schema before implementation; add it to OpenAPI/Postman. Do not silently overload comment creation for reviews.
3. Require Keycloak-authenticated `UCE_CLIENT` for client feedback writes unless the product owner explicitly defines another role. Derive author identity from the validated token, never trust an author ID in the body. Enforce ownership for any later edit/delete route.
4. Define the allowed rating range, text length, duplicate-review policy, and purchase/eligibility rule with the product owner before finalizing schema. Use validation at the API edge and domain invariants in the use case.
5. Persist feedback using the module's relational persistence pattern and a versioned migration. Render text as text; sanitize/encode at the UI boundary and validate size/content on the server.
6. Keep public feedback read models free of email, account IDs, tokens, or other private profile fields. Build UI in the marketplace detail page; real-time buyer/seller conversation remains outside this story.

## ODD

- **Structured events:** `feedback.comment.created`, `feedback.review.created`, `feedback.write.rejected`, `feedback.moderation.changed`, and `feedback.read.failed`. Include correlation ID, operation, actor role, result, duration, and bounded rejection category. Do not log feedback text, email, token, or raw request body.
- **Health:** Verify `GET /actuator/health` returns `200`/`UP`. PostgreSQL readiness is required. If moderation is external/required for publication, measure its availability separately and document safe degraded behavior rather than blocking all reads without a product decision.
- **Metrics:** `feedback.read.requests`, `feedback.write.requests`, and `.failures` counters by operation/role/status; `feedback.write.duration` timer; `feedback.validation.rejections` counter by bounded reason; and a moderation queue depth/age metric only if a queue is implemented. No user/venture IDs or text labels.
- **Operational checks:** Alert on sustained write failures, datastore unavailability, and moderation backlog/latency when applicable. Test success, validation, auth/eligibility rejection, and read error instrumentation with sanitized logs.
