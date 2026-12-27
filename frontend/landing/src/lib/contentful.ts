import { BASE_PATH, site } from '@/config/site';

/**
 * Contentful Headless CMS client and fetch layer (UT-13, FR-31, NFR-06).
 *
 * Reads CONTENTFUL_SPACE_ID and CONTENTFUL_DELIVERY_TOKEN (and optional
 * CONTENTFUL_ENVIRONMENT / CONTENTFUL_HOST) from environment variables to
 * fetch editorial content at build time for the Astro Jamstack landing page.
 *
 * While UT-168 CMS provisioning is pending (or if credentials are missing or
 * a request fails), every fetch safely falls back to local static defaults so
 * builds remain deterministic and never break.
 */
export interface ContentfulConfig {
  spaceId: string;
  accessToken: string;
  environment: string;
  host: string;
}

function readEnv(key: string): string {
  const fromProcess = typeof process !== 'undefined' ? process.env[key] : undefined;
  const fromImportMeta = (import.meta.env as Record<string, string | undefined> | undefined)?.[key];
  return (fromProcess ?? fromImportMeta ?? '').trim();
}

export const contentfulConfig: ContentfulConfig = {
  spaceId: readEnv('CONTENTFUL_SPACE_ID'),
  accessToken: readEnv('CONTENTFUL_DELIVERY_TOKEN'),
  environment: readEnv('CONTENTFUL_ENVIRONMENT') || 'master',
  host: (readEnv('CONTENTFUL_HOST') || 'https://cdn.contentful.com').replace(/\/+$/, ''),
};

export interface LandingCmsContent {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
}

export interface LandingContentResult {
  content: LandingCmsContent;
  source: 'cms' | 'fallback';
}

interface ContentfulEntry<TFields> {
  fields?: TFields;
}

interface ContentfulEntriesResponse<TFields> {
  items?: ContentfulEntry<TFields>[];
}

// Safe static fallback used while UT-168 CMS provisioning is pending.
export const DEFAULT_LANDING_CONTENT: LandingCmsContent = {
  heroEyebrow: 'Universidad Central del Ecuador',
  heroTitle: `${site.name}: student ventures in one UCE space`,
  heroDescription:
    'A campus marketplace where UCE students post their products and services, and the university community can find them without searching across scattered posts.',
  heroPrimaryCtaLabel: 'Sign up / Log in',
  heroSecondaryCtaLabel: 'See the demo',
  heroSecondaryCtaHref: `${BASE_PATH}/#demo`,
  ctaTitle: 'Get started',
  ctaDescription:
    'Ready to browse student ventures or publish your own? Sign up or log in with your UCE Trade account to enter the marketplace.',
  ctaPrimaryLabel: 'Sign up / Log in',
  ctaSecondaryLabel: 'Learn more',
  ctaSecondaryHref: `${BASE_PATH}/#about`,
};

export function isCmsConfigured(config: ContentfulConfig = contentfulConfig): boolean {
  return Boolean(config.spaceId && config.accessToken);
}

function asNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function mergeLandingFields(
  fields: Partial<Record<keyof LandingCmsContent, unknown>>,
): LandingCmsContent {
  return {
    heroEyebrow: asNonEmptyString(fields.heroEyebrow) ?? DEFAULT_LANDING_CONTENT.heroEyebrow,
    heroTitle: asNonEmptyString(fields.heroTitle) ?? DEFAULT_LANDING_CONTENT.heroTitle,
    heroDescription:
      asNonEmptyString(fields.heroDescription) ?? DEFAULT_LANDING_CONTENT.heroDescription,
    heroPrimaryCtaLabel:
      asNonEmptyString(fields.heroPrimaryCtaLabel) ?? DEFAULT_LANDING_CONTENT.heroPrimaryCtaLabel,
    heroSecondaryCtaLabel:
      asNonEmptyString(fields.heroSecondaryCtaLabel) ??
      DEFAULT_LANDING_CONTENT.heroSecondaryCtaLabel,
    heroSecondaryCtaHref:
      asNonEmptyString(fields.heroSecondaryCtaHref) ?? DEFAULT_LANDING_CONTENT.heroSecondaryCtaHref,
    ctaTitle: asNonEmptyString(fields.ctaTitle) ?? DEFAULT_LANDING_CONTENT.ctaTitle,
    ctaDescription:
      asNonEmptyString(fields.ctaDescription) ?? DEFAULT_LANDING_CONTENT.ctaDescription,
    ctaPrimaryLabel:
      asNonEmptyString(fields.ctaPrimaryLabel) ?? DEFAULT_LANDING_CONTENT.ctaPrimaryLabel,
    ctaSecondaryLabel:
      asNonEmptyString(fields.ctaSecondaryLabel) ?? DEFAULT_LANDING_CONTENT.ctaSecondaryLabel,
    ctaSecondaryHref:
      asNonEmptyString(fields.ctaSecondaryHref) ?? DEFAULT_LANDING_CONTENT.ctaSecondaryHref,
  };
}

export async function fetchCmsEntries<TFields extends Record<string, unknown>>(
  contentType: string,
  options: { limit?: number; timeoutMs?: number; config?: ContentfulConfig } = {},
): Promise<TFields[] | null> {
  const config = options.config ?? contentfulConfig;
  if (!isCmsConfigured(config)) {
    return null;
  }

  const limit = options.limit ?? 10;
  const timeoutMs = options.timeoutMs ?? 5000;
  const url = new URL(
    `/spaces/${encodeURIComponent(config.spaceId)}/environments/${encodeURIComponent(config.environment)}/entries`,
    config.host,
  );
  url.searchParams.set('content_type', contentType);
  url.searchParams.set('limit', String(limit));

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      console.warn(
        `[cms] Contentful returned HTTP ${response.status} for content_type="${contentType}". Using fallback content.`,
      );
      return null;
    }

    const payload = (await response.json()) as ContentfulEntriesResponse<TFields>;
    if (!Array.isArray(payload.items)) {
      console.warn(
        `[cms] Unexpected Contentful payload shape for content_type="${contentType}". Using fallback content.`,
      );
      return null;
    }

    return payload.items
      .map((item) => item.fields)
      .filter((fields): fields is TFields => Boolean(fields && typeof fields === 'object'));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `[cms] Failed to fetch "${contentType}" from Contentful (${message}). Using fallback content.`,
    );
    return null;
  }
}

export async function getLandingContent(
  config: ContentfulConfig = contentfulConfig,
): Promise<LandingContentResult> {
  if (!isCmsConfigured(config)) {
    return { content: DEFAULT_LANDING_CONTENT, source: 'fallback' };
  }

  const contentType = readEnv('CONTENTFUL_LANDING_CONTENT_TYPE') || 'landingPage';
  const entries = await fetchCmsEntries<Partial<Record<keyof LandingCmsContent, unknown>>>(
    contentType,
    { limit: 1, config },
  );

  const first = entries?.[0];
  if (!first) {
    return { content: DEFAULT_LANDING_CONTENT, source: 'fallback' };
  }

  return { content: mergeLandingFields(first), source: 'cms' };
}
