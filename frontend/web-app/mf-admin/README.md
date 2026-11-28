# mf-admin (`frontend/web-app/mf-admin`)

Admin Micro-Frontend (moderation, commission settings and audit dashboards).

## Architecture

Follows **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`:
- **View:** `src/components/` (`atoms/`, `molecules/`, `organisms/`, `templates/`) and `src/pages/`
- **ViewModel:** `src/hooks/`
- **Model:** `src/api/` and `src/model/`
