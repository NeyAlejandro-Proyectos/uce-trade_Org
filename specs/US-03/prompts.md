# US-03 — AI prompts and traceability

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect the catalog/search module scaffolds, Postman requests, marketplace microfrontend, and available datastore/search configuration. Define browse, public detail, suggestions, pagination, empty/error states, and publication visibility. Do not assume undocumented query parameters or claim missing controllers exist.” | US03-R1–R5; US03-AC1–AC7 |
| **Implementation:** “Implement catalog reads and text suggestions in the existing query modules; filter unpublished/private data server-side, bound input and pagination, and preserve the confirmed Postman contract. Build matching marketplace views using MVVM, TanStack Query for server state, and Zustand only for shared UI state.” | US03-R1–R3, US03-R5; US03-AC1–AC5 |
| **Testing:** “Add API and UI tests for published results, public details, search suggestions, no matches, invalid/large query parameters, service errors, and non-disclosure of unpublished/private fields. Do not assert data absent from the source fixtures.” | US03-R1–R3, US03-R5; US03-AC1–AC5 |
| **Performance/ODD:** “Create a repeatable load test for `GET /api/v1/search/suggest` and report dataset, concurrency, cache state, p95/p99, errors, and whether p95 is under 200 ms. Verify safe structured logs, bounded-cardinality metrics, and dependency/readiness health.” | US03-R4–R5; US03-AC5–AC7 |
