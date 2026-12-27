import type { APIRoute } from 'astro';
import { BASE_PATH } from '@/config/site';

export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\nAllow: ${BASE_PATH}/\n\nSitemap: ${new URL(`${BASE_PATH}/sitemap-index.xml`, site)}\n`,
  );
