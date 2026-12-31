export const BASE_PATH = '/landing';

export interface NavItem {
  label: string;
  href: `${typeof BASE_PATH}/#${string}`;
}

// Single source of truth for the project identity.
export const site = {
  name: 'UCE Trade',
  title: 'UCE Trade | The marketplace for UCE student ventures',
  description:
    'UCE Trade is the community marketplace of the Universidad Central del Ecuador, where student entrepreneurs publish their ventures and services.',
  lang: 'en',
  locale: 'en_US',
  basePath: BASE_PATH,
  appUrl: '/',
  ogImage: `${BASE_PATH}/og-image.png`,
  ogImageAlt: 'UCE Trade, the marketplace for UCE student ventures',
  repoUrl: 'https://github.com/NeyAlejandro-Proyectos/deber-grupo7-astro',
  projectRepoUrl: 'https://github.com/NeyAlejandro-Proyectos/uce-trade_Org',
} as const;

// Each href matches the id of a section in src/pages/index.astro.
export const navigation: NavItem[] = [
  { label: 'About', href: `${BASE_PATH}/#about` },
  { label: 'Features', href: `${BASE_PATH}/#features` },
  { label: 'Benefits', href: `${BASE_PATH}/#benefits` },
  { label: 'Technologies', href: `${BASE_PATH}/#technologies` },
  { label: 'Demo', href: `${BASE_PATH}/#demo` },
  { label: 'Team', href: `${BASE_PATH}/#team` },
];
