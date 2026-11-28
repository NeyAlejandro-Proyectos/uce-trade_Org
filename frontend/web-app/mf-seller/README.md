# mf-seller (`frontend/web-app/mf-seller`)

Seller Panel Micro-Frontend (venture publishing, orders and commission preview).

## Architecture

Follows **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`:
- **View:** `src/components/` (`atoms/`, `molecules/`, `organisms/`, `templates/`) and `src/pages/`
- **ViewModel:** `src/hooks/`
- **Model:** `src/api/` and `src/model/`
