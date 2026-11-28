# mf-marketplace (`frontend/web-app/mf-marketplace`)

Marketplace Micro-Frontend (catalog browsing, search, venture details and checkout).

## Architecture

Follows **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`:
- **View:** `src/components/` (`atoms/`, `molecules/`, `organisms/`, `templates/`) and `src/pages/`
- **ViewModel:** `src/hooks/`
- **Model:** `src/api/` and `src/model/`
