import type { CapacitorConfig } from '@capacitor/cli';
// Node global available when the Capacitor CLI loads this file
declare const process: { env: Record<string, string | undefined> };

// Keycloak login (UT-24): allow the Android WebView to open the Keycloak page itself,
// so it can redirect back to https://localhost. The host comes from android.yml.
const keycloakUrl = process.env.VITE_KEYCLOAK_URL;

const config: CapacitorConfig = {
  appId: 'ec.edu.uce.trade',
  appName: 'UCE Trade',
  webDir: 'dist',
  ...(keycloakUrl && { server: { allowNavigation: [new URL(keycloakUrl).host] } }),
};

export default config;