# US-08: Predictive Search and Filters

- **Jira ID:** `UT-29`
- **Epic:** `UT-52` (Marketplace)
- **Sprint:** 6
- **Story Points:** 5
- **Requirements Covered:** `FR-10`, `FR-11`
- **Depends on:** `US-07` (`UT-28`, catalog endpoint, categories and Explorer page)
- **Related NFRs:** `NFR-03` (Autocomplete under 200 ms), `NFR-11` (Rate limiting), `NFR-15` (WCAG 2.1 AA), `NFR-19` (English documentation), `NFR-27` (OpenAPI/Swagger), `NFR-28` (SDD specs), `NFR-29` (MVVM and query conventions)

## User Story
As a **client**, I want a **predictive search bar and filters**, so that **I can find what I need quickly**.

## Business Rules
1. Search, suggestions and filters are public and return only `APPROVED` ventures that are not soft-deleted.
2. Suggestions start at **2 characters** and show at most **5** ventures whose title contains the text. Titles that start with the text go first.
3. The suggestion endpoint responds in under **200 ms** (`NFR-03`), measured on the server.
4. The catalog search (`q`) matches the title or the description. It ignores upper and lower case and leading or trailing spaces.
5. The text search and the category filter can be combined: a venture must match both.
6. Changing the text or the category returns to the first page.
7. The search text accepts up to 100 characters.

## Acceptance Criteria (Given / When / Then)

### AC1: Suggestions while typing
- **Given** an approved venture named "Custom Brand Identity & Logo Pack"
- **When** a user types "logo" in the search bar
- **Then** the venture appears in the suggestion list with its title, category and price, without pressing Enter.

### AC2: Suggestions in under 200 ms (`NFR-03`)
- **Given** 1,000 approved ventures in the database
- **When** `GET /api/v1/search/suggest?q=logo` is called repeatedly in a load test
- **Then** the 95th percentile of the server response time is under 200 ms.

### AC3: Combine search and category
- **Given** approved ventures that contain "logo" in "Design" and in "Marketing & Writing"
- **When** the user searches "logo" and selects the "Design" category
- **Then** only the "Design" ventures that contain "logo" are shown, 20 per page.

### AC4: Select a suggestion or press Enter
- **Given** the suggestion list is open
- **When** the user selects a suggestion, or presses Enter with their own text
- **Then** the Explorer shows the catalog results for that text.

### AC5: Shareable results
- **Given** a user with a search text and a category applied
- **When** they reload the page or open the same URL in another browser
- **Then** the same text, category and page are applied.

### AC6: No results and clear filters
- **Given** a search that matches no venture
- **When** the results load
- **Then** the UI shows "No ventures found" and a "Clear filters" action that shows the full catalog again.

### AC7: Invalid search parameters (`400`)
- **Given** a suggestion request without `q` or with fewer than 2 characters, a `q` longer than 100 characters, or a `categoryId` that is not a UUID
- **When** the API receives it
- **Then** it returns `400 VALIDATION_ERROR` (`RFC 7807` `ProblemDetail`).

### AC8: Keyboard and screen reader use (`NFR-15`)
- **Given** a user who does not use a mouse
- **When** they type in the search bar
- **Then** they can move through the suggestions with the arrow keys, select one with Enter and close the list with Escape, and the screen reader announces the options.

## Edge Cases & Error Handling
- `%`, `_` and `\` are treated as normal text, not as wildcards.
- A blank `q` in the catalog request is ignored and returns the catalog without a text filter.
- A valid `categoryId` that does not exist returns `200 OK` with an empty list.
- An answer that arrives late for an older text must not replace the suggestions of the current text.
- The instructor's Cloudflare limits `/api` to 20 requests every 10 seconds. If the API returns `429` while suggesting, the list closes without an error and the user can still search with Enter.

## Out of Scope
- Semantic search with RAG (`US-24`).
- Filters by price or rating. `FR-11` mentions "other relevant criteria", but the acceptance criteria in Jira only require the category.
- Spelling correction and accent-insensitive search.

## Open Decisions
- **Search engine:** `NFR-03` and the Data Model define Elasticsearch, but the API does not use it yet. This spec proposes PostgreSQL for Sprint 6, with the same API contract, and Elasticsearch in a later story. The Architect must confirm it before development starts.
