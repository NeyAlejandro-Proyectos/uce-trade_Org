import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { keycloak } from './keycloak';

// Android login (UT-173, UT-186): a redirect from Keycloak back to https://localhost is not served by the
// Capacitor WebView (net::ERR_CONNECTION_REFUSED), so on Android the Keycloak page opens in the system
// browser and returns to the app through its environment-specific URL scheme (VITE_NATIVE_AUTH_SCHEME).
const NATIVE_AUTH_SCHEME = (import.meta.env.VITE_NATIVE_AUTH_SCHEME || 'ec.edu.uce.trade').trim();
export const NATIVE_REDIRECT_URI = `${NATIVE_AUTH_SCHEME}://auth/callback`;

export function isNativeApp(): boolean {
    return Capacitor.isNativePlatform();
}

// Builds the same Authorization Code + PKCE request as the web app, with the app scheme as redirect URI.
// keycloak-js stores the state and the PKCE verifier in the WebView storage before the browser opens.
export async function nativeLogin(loginHint: string): Promise<void> {
    const url = await keycloak.createLoginUrl({ loginHint, redirectUri: NATIVE_REDIRECT_URI });
    await Browser.open({ url });
}

// Receives ec.edu.uce.trade://auth/callback#state=...&code=... and hands the fragment to /auth/callback
// inside the WebView, where keycloak-js finishes the PKCE exchange with the redirect URI it stored.
export function registerNativeAuthListener(): void {
    if (!isNativeApp()) return;
    void App.addListener('appUrlOpen', ({ url }) => {
        if (!url.startsWith(NATIVE_REDIRECT_URI)) return;
        Browser.close().catch(() => undefined);
        const hashIndex = url.indexOf('#');
        const fragment = hashIndex >= 0 ? url.slice(hashIndex) : '';
        window.location.replace(`${window.location.origin}/auth/callback${fragment}`);
    });
}