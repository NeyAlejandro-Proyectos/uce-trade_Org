# US-02 — AI prompts and traceability

| Prompt | Requirement / acceptance mapping |
|---|---|
| **Specification:** “Inspect the ventures module, seller and marketplace microfrontends, image compressor, deployment storage configuration, and venture requests in the Postman collection. Specify the student-owned venture lifecycle, validation, image limits, status behavior, authorization, and errors. Label unimplemented route behavior as a contract, not existing code.” | US02-R1–R5; US02-AC1–AC8 |
| **Implementation:** “Implement the venture use cases and MVC adapters within the existing hexagonal module boundaries. Enforce student role and per-record ownership server-side; keep image bytes outside PostgreSQL and validate uploads on the server. Match the confirmed Postman contract and do not change unrelated modules.” | US02-R1–R4; US02-AC1–AC6 |
| **Frontend:** “Build the seller venture workflow in `mf-seller` using its MVVM/Atomic Design layout, TanStack Query for remote data, and existing image-compressor integration. Include loading, empty, validation, upload, success, and failure states; do not trust UI-only authorization.” | US02-R1–R4; US02-AC1–AC6 |
| **Testing/ODD:** “Test valid and invalid create/update, owner and non-owner access, delete visibility, image type/size rejection, and object-storage failures. Assert safe structured events, bounded metrics, readiness behavior, and no PII, image contents, credentials, or signed URLs in logs.” | US02-R1–R5; US02-AC1–AC8 |
