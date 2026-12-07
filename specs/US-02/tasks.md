# US-02 — Implementation tasks

- [ ] Compare the `ventures` module scaffold with all venture requests in `postman/UCE Trade API.postman_collection.json`; document any route/DTO gaps before coding.
- [ ] Define venture fields, lifecycle/moderation states, ownership rules, and validation in the domain/application layer.
- [ ] Implement/complete `GET /api/v1/ventures/me`, create, read, update, delete, and image upload adapters with explicit status/error contracts.
- [ ] Enforce authenticated `UCE_STUDENT` access and owner checks server-side; cover admin behavior separately from seller mutation.
- [ ] Persist listing data and image references with an explicit, versioned schema migration; avoid production schema mutation by Hibernate.
- [ ] Build seller create/list/edit/delete UI in `mf-seller`; add empty, loading, validation, upload progress, and failure states.
- [ ] Integrate image compression and server-side validation; never persist binary data in listing rows or leak storage credentials/URLs.
- [ ] Add unit tests for required fields and lifecycle rules, integration tests for ownership/authorization and persistence, and UI tests for seller journeys.
- [ ] Add structured events and bounded-cardinality operation/upload metrics; verify required health checks and sanitized output.
- [ ] Update Postman and API documentation from the implemented contract; run backend `mvn test`, relevant root frontend tasks, and applicable Compose validation.
