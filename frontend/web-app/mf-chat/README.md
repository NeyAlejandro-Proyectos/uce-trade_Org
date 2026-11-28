# mf-chat (`frontend/web-app/mf-chat`)

Chat Micro-Frontend (real-time WebSocket + STOMP messaging and notifications).

## Architecture

Follows **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`:
- **View:** `src/components/` (`atoms/`, `molecules/`, `organisms/`, `templates/`) and `src/pages/`
- **ViewModel:** `src/hooks/`
- **Model:** `src/api/` and `src/model/`
