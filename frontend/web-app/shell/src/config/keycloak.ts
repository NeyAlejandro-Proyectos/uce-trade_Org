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
// adapter 'default' (UT-173): inside the Android APK Capacitor exposes window.cordova, so keycloak-js
// would pick its deprecated Cordova adapter, which ignores our redirectUri and returns to http://localhost
// (Android then opens that URL in Chrome). The default adapter keeps the login inside the app WebView.
export function initKeycloak(): Promise<boolean> {
    initPromise ??= keycloak.init({
        adapter: 'default',
        pkceMethod: 'S256',
        checkLoginIframe: false,
    });
    return initPromise;
}