# shell (`frontend/web-app/shell`)

Module Federation Host Application (routing, Keycloak OIDC auth, global layout and tokens).

## Architecture

Follows **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`:
- **View:** `src/components/` (`atoms/`, `molecules/`, `organisms/`, `templates/`) and `src/pages/`
- **ViewModel:** `src/hooks/`
- **Model:** `src/api/` and `src/model/`
