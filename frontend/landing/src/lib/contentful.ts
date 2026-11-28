/**
 * Contentful Headless CMS client configuration (UT-13, FR-31, NFR-06).
 *
 * Reads CONTENTFUL_SPACE_ID and CONTENTFUL_DELIVERY_TOKEN from environment
 * variables to fetch editorial content for the Astro Jamstack landing page.
 */
export interface ContentfulConfig {
  spaceId: string;
  accessToken: string;
  environment: string;
}

export const contentfulConfig: ContentfulConfig = {
  spaceId: process.env.CONTENTFUL_SPACE_ID ?? "",
  accessToken: process.env.CONTENTFUL_DELIVERY_TOKEN ?? "",
  environment: process.env.CONTENTFUL_ENVIRONMENT ?? "master",
};
