// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Canonical and Open Graph URLs need the public domain. Vercel provides it at
// build time; SITE_URL overrides it for any other host.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site =
  process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : 'http://localhost:4321');

export default defineConfig({
  site,
  base: '/landing',
  output: 'static',
  // Keep the spaces between inline elements (Astro 7 strips them by default).
  compressHTML: true,
  integrations: [react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
