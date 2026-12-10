import Keycloak from 'keycloak-js';

// Keycloak OIDC client for the shell (UT-24, NFR-01).
// Public client "uce-trade-web": Authorization Code + PKCE S256, no client secret.
// Tokens live in memory only (never in localStorage).
export const keycloak = new Keycloak({
    url: import.meta.env.VITE_KEYCLOAK_URL,
    realm: import.meta.env.VITE_KEYCLOAK_REALM,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
});

let initPromise: Promise<boolean> | null = null;

// keycloak-js can only be initialized once, so every caller shares the same promise
// (React StrictMode runs effects twice in development).
export function initKeycloak(): Promise<boolean> {
    initPromise ??= keycloak.init({
        pkceMethod: 'S256',
        checkLoginIframe: false,
    });
    return initPromise;
}