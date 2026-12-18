# config

App-level configuration, environment variables, and Module Federation settings.

| File | Description |
|---|---|
| `keycloak.ts` | `keycloak-js` client for the public client `uce-trade-web` (UT-24): Authorization Code + PKCE S256. `initKeycloak()` runs once per page load and exchanges the code returned by Keycloak for the tokens, which stay in memory. Reads `VITE_KEYCLOAK_URL`, `VITE_KEYCLOAK_REALM` and `VITE_KEYCLOAK_CLIENT_ID`. |