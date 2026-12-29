# Technical Plan — US-06 (`UT-27`)

## Scope & Alignment
- **Backend (`catalog` module):** Add `GET /api/v1/catalog/home`.
- **Frontend (`shell`):** Replace the placeholder at `/home` with the public marketplace Home page.
- **Contract:** API Specification 3.3 (`UT-10`). The endpoint is already public in `SecurityConfig.java`.

## Current State
- `/home` renders `HomePage.tsx`, a placeholder with only the `UserMenu`, and is protected by `RoleGuard`.
- `/student/dashboard` and `/admin/dashboard` render the same placeholder component.
- `total_sales` and `average_rating` exist in `ventures`, but nothing updates them yet.

## Backend Design (`backend/uce-trade-api`)
- **Endpoint:** `GET /api/v1/catalog/home` in `CatalogController.java`, returning `200 OK`.
- **Response:** the API Specification describes this endpoint but has no example. Proposed contract, to be added to section 3.3:

```json
{
  "categories": [
    {
      "id": "3c99a12b-44d1-4e8a-9123-abcdef123456",
      "name": "Design",
      "slug": "design",
      "iconUrl": null
    }
  ],
  "featured": [
    {
      "id": "a1b2c3d4-5678-90ab-cdef-112233445566",
      "title": "Custom Brand Identity & Logo Pack",
      "categoryName": "Design",
      "price": 30.00,
      "averageRating": null,
      "thumbnailUrl": null,
      "status": "APPROVED"
    }
  ]
}
```

- **Application:** `GetCatalogHomeUseCase`, reusing `CategoryRepositoryPort` and `CatalogQueryPort` from `US-07` with a new `findFeatured(limit)` method.
- **Query order:** `COALESCE(total_sales, 0) DESC, average_rating DESC NULLS LAST, created_at DESC, id`, limited to 8.

## Frontend Design (`frontend/web-app/shell`)
- **Page:** new `pages/MarketplaceHomePage.tsx` for `/home`, outside `RoleGuard`. Keep the current `HomePage.tsx` for the two dashboards.
- **Default route:** visitors without a session who open an unknown path go to `/home` instead of `/login`. Protected pages still redirect to `/login`.
- **Navigation bar:** show "Home", "Explorer" and "Log in" to visitors, and the user menu to signed-in users. PR #91 (`UT-122`) also changes `AppNavBar.tsx`, so start from that version once it is merged.
- **ViewModel:** `hooks/useCatalogHome.ts` with key `['catalog', 'home']` and a 2-minute `staleTime`.
- **View:** `components/organisms/CategoryGrid.tsx`, and `VentureGrid` and `VentureCard` from `US-07`.
- **Accessibility and design:** follow the Wireframes & Style Guide (`UT-6`); one `h1`, a heading for each section, and categories as real links that work with the keyboard.

## Verification Plan
- Backend tests for the ranking (including `null` ratings), the limit of 8, the exclusion of non-approved ventures and access without a token.
- Frontend tests for data, empty and error states, the category link, and the visitor and signed-in versions of the navigation bar.
- Run the existing login E2E tests again, because the route after login for clients (`/home`) changes its content.
- Manual verification on QA of AC1–AC7 on desktop and mobile widths.
