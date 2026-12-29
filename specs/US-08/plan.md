# Technical Plan — US-08 (`UT-29`)

## Scope & Alignment
- **Backend:** Add `GET /api/v1/search/suggest` (`search` module) and the `q` and `categoryId` filters of `GET /api/v1/catalog/ventures` (`catalog` module, `US-07`).
- **Frontend (`shell`):** Add the search bar with suggestions and the category filter to `/explorer`.
- **Contract:** API Specification 3.3 (`UT-10`). The endpoints are already public in `SecurityConfig.java`.

## Design Decision (to be confirmed by the Architect)
Sprint 6 uses PostgreSQL behind an outbound port (`VentureSuggestionPort`).
- The API has no Elasticsearch client, index or synchronization events yet, and adding them does not fit in this sprint.
- With the number of ventures of the project, a PostgreSQL query is expected to meet the 200 ms target. AC2 verifies it.
- Elasticsearch can replace the adapter later without changing the API contract or the front end.

## Backend Design (`backend/uce-trade-api`)
- **Suggestions (`search` module):**
  - `SuggestVenturesUseCase`, `VentureSuggestionPort` and a PostgreSQL adapter.
  - `SearchController`: `GET /api/v1/search/suggest?q=logo` returns `{ "query": "logo", "suggestions": [{ "id", "title", "categoryName", "price" }] }`.
  - Order: titles that start with the text, then the rest, both alphabetically; limit 5.
- **Catalog filters (`catalog` module):** extend `CatalogQueryPort` with the optional `q` (title or description) and `categoryId`, combined with `AND`.
- **Safe text search:** bound parameters with `ILIKE ... ESCAPE '\'`, escaping `%`, `_` and `\` in the user's text. Never concatenate the text into the SQL.
- **Index:** if AC2 fails, add a `pg_trgm` GIN index on `ventures.title` in a new Flyway migration.
- **Privacy:** do not write the search text to the logs or use it as a metric label (engineering constitution).

## Frontend Design (`frontend/web-app/shell`)
- **Search bar:** `components/molecules/VentureSearchBar.tsx` with MUI `Autocomplete` in `freeSolo` mode and without client-side filtering.
- **Request control:** `hooks/useVentureSuggestions.ts` with a **300 ms** debounce, a minimum of 2 characters, cancellation of old requests with the TanStack Query `signal`, and a 2-minute `staleTime`. The Front-end Architecture suggests a 100 ms debounce; 300 ms is used because of the Cloudflare limit of 20 requests every 10 seconds.
- **Category filter:** a labelled select with "All categories" and the values of `GET /api/v1/categories`.
- **URL as the source of truth:** `/explorer?q=logo&categoryId=...&page=1`. The Home page categories (`US-06`) use the same parameter.

## Verification Plan
- Backend tests for the suggestion order and limit, combined filters, special characters, non-approved ventures and `400` responses.
- k6 scenario for `GET /api/v1/search/suggest` in `tests/k6`, run directly against the API (not through Cloudflare) with 1,000 approved ventures and the threshold `p(95)<200`.
- Frontend tests for the debounce, the minimum length, keyboard selection, `429` handling, URL state and "Clear filters".
- Playwright flow: open the Explorer, search, filter by category and clear the filters.
- Manual verification on QA of AC1 and AC3–AC8.
