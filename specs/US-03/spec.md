# US-03 — Discover ventures in the marketplace

## User story

As a marketplace visitor or client, I want to browse and search published ventures so that I can find relevant UCE student products and services.

## Requirements

- **US03-R1 (FR-08):** A visitor can view the catalog home and published venture listings.
- **US03-R2 (FR-09):** A visitor can open a venture detail view containing its public listing data.
- **US03-R3 (FR-10, FR-11):** A visitor can search by text and receive relevant suggestions/results.
- **US03-R4 (NFR-03):** Predictive search targets p95 response latency below 200 ms under the documented benchmark/load profile.
- **US03-R5 (NFR-10):** Search results and catalog data do not expose private seller or unpublished listing data.

## Endpoint and UI touchpoints

- **Documented Postman contract:** `GET /api/v1/catalog/home`, `GET /api/v1/catalog/ventures`, and `GET /api/v1/search/suggest`. Search query, filtering, pagination, and empty-result semantics must be confirmed from the collection/API implementation before freezing the request schema.
- **UI:** `frontend/web-app/mf-marketplace/` for catalog home, search, result list, and venture details; `frontend/web-app/shell/` for global routing/navigation. `frontend/landing/` may link to the public marketplace.
- Backend ownership is in the `catalog` and `search` modules. Postman documents the routes; verify implementation status because only identity web-controller code is currently present in the backend tree.

## Acceptance criteria

- **US03-AC1 (US03-R1):** Given a visitor opens catalog home, when the service succeeds, then published catalog content is returned and rendered with a deterministic loading, empty, and error state.
- **US03-AC2 (US03-R1, US03-R2):** Given the catalog contains a published venture, when a visitor opens it, then public detail fields render; unpublished/private fields and seller credentials are not returned.
- **US03-AC3 (US03-R3):** Given a visitor enters a non-empty query, when suggestions are requested, then relevant suggestions are returned for that query and selecting one leads to matching results or detail.
- **US03-AC4 (US03-R3):** Given no venture matches the query/filter, when results return, then the UI shows a clear empty state and does not present unrelated results as a match.
- **US03-AC5 (US03-R5):** Given a listing is not public/published or a caller has no permission to see internal fields, when catalog or search is queried, then the response omits that listing/private data irrespective of client-side filtering.
- **US03-AC6 (US03-R4):** Under the agreed reproducible predictive-search benchmark and data volume, p95 `GET /api/v1/search/suggest` latency is below 200 ms; report the tested profile and percentile.
- **US03-AC7:** Given the service is deployed, the API returns healthy status at `GET /actuator/health`; dependency failures that prevent catalog/search service are visible in readiness and operational telemetry.
