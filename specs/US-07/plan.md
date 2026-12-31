# Technical Plan — US-07 (`UT-28`)

## Scope & Alignment
- **Backend (`catalog` module):** Add the categories table, `GET /api/v1/categories` and the paginated `GET /api/v1/catalog/ventures`.
- **Frontend (`shell`):** Add the public `/explorer` page with the venture grid and pagination.
- **Contract:** API Specification 3.3 (`UT-10`). Both endpoints are already public in `SecurityConfig.java`; no security change is needed.

## Current State
- The `catalog` module contains only `package-info.java` files.
- `ventures` already has `status`, `category_id`, `total_sales` and `average_rating`, and the index `idx_ventures_status_category` (`V4__create_ventures_table.sql`).
- There is no `categories` table. The six categories are constants in `frontend/web-app/shell/src/model/venture.ts` (`VENTURE_CATEGORIES`).

## Design Decision
The screens are built in `frontend/web-app/shell`, like the venture and admin screens of the previous sprints. `mf-marketplace` is still an empty scaffold, and configuring Module Federation does not fit in this sprint. Components stay free of shell-only dependencies so they can be moved to `mf-marketplace` later (`NFR-20`).

## Backend Design (`backend/uce-trade-api`)
- **Migration (next free Flyway version, `V5` at the time of writing):** idempotent, like the existing migrations.
  - Create `categories`: `id UUID` (PK), `name`, `slug` (unique), `description`, `icon_url`, `created_at`, `updated_at` (Data Model, `UT-9`).
  - Insert the six categories below with `ON CONFLICT DO NOTHING`.
  - Move any venture with an unknown `category_id` to "Other Services", then add the foreign key `ventures.category_id -> categories.id`.
  - The commission story (`UT-136`) may also need a migration for `platform_configs`: agree on the version numbers before merging.

| Id | Name | Slug |
| --- | --- | --- |
| `3c99a12b-44d1-4e8a-9123-abcdef123456` | Design | `design` |
| `4d88b23c-55e2-4f9b-8234-bcdef1234567` | Software & Tech | `software-tech` |
| `5e77c34d-66f3-4a0c-9345-cdef12345678` | Academic Tutoring | `academic-tutoring` |
| `6f66d45e-7704-4b1d-a456-def123456789` | Photography & Video | `photography-video` |
| `7055e56f-8815-4c2e-b567-ef1234567890` | Marketing & Writing | `marketing-writing` |
| `8144f670-9926-4d3f-c678-f12345678901` | Other Services | `other-services` |

- **Domain (`catalog/domain`):** `Category`, `CatalogVenture`, `CatalogPage`.
- **Application (`catalog/application`):** `ListCategoriesUseCase`, `BrowseCatalogUseCase`, and the outbound ports `CategoryRepositoryPort` and `CatalogQueryPort`.
- **Outbound adapter (`catalog/adapters/out/persistence`):** read-only query joining `ventures` and `categories`, filtered by `status = 'APPROVED'` and `deleted_at IS NULL`, ordered by `created_at DESC, id`.
- **Inbound adapter (`catalog/adapters/in/web/CatalogController.java`):**
  - `GET /api/v1/categories` returns `{ "items": [...] }`.
  - `GET /api/v1/catalog/ventures?page=0&size=20` returns `page`, `size`, `totalElements`, `totalPages` and `items`.
- **Error responses:** `400` (`VALIDATION_ERROR`) as `ProblemDetail`.

## Frontend Design (`frontend/web-app/shell`)
- **Route:** public `/explorer` in `App.tsx`, outside `RoleGuard`.
- **Model and API:** `model/catalog.ts` and `api/catalogApi.ts`. Public calls do not send the `Authorization` header, so an expired token cannot cause a `401`.
- **ViewModel:** `hooks/useCatalog.ts` with TanStack Query, key `['catalog', 'ventures', { page, size, categoryId, q }]` and a 2-minute `staleTime` (Front-end Architecture 3.1).
- **View:** `pages/ExplorerPage.tsx`, `components/organisms/VentureGrid.tsx`, `components/molecules/VentureCard.tsx` and MUI `Pagination`.
- **URL:** `/explorer?page=2`. The URL counts pages from 1 and the API from 0.
- **Venture form:** replace `VENTURE_CATEGORIES` with `GET /api/v1/categories`, keeping the constants only as a fallback when the request fails.
- **Accessibility:** one `h1`, venture titles as headings, a labelled pagination `nav`, and results announced with `aria-live="polite"`.

## Verification Plan
- Backend unit tests for the use cases and controller tests for `200`, `400` and access without a token.
- Persistence tests: only approved and not deleted ventures, stable order, correct totals.
- Frontend tests for loading, empty, error and data states and for the page change.
- Update the OpenAPI annotations and the Postman requests "Get Catalog Ventures" and "Get Categories".
- Manual verification on QA of AC1–AC7.
