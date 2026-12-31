# UCE Trade Landing Page with Astro · Group 7

Group assignment for **Web Programming** · Information Systems Engineering Program · **Universidad Central del Ecuador** · Seventh semester · Professor: Eng. Juan Pablo Guevara MSc.

**Public URL:** <https://deber-grupo7-astro.vercel.app>

## Description

Landing page that presents [UCE Trade](https://github.com/NeyAlejandro-Proyectos/uce-trade_Org), the final project of the group: a marketplace where student entrepreneurs of the Universidad Central del Ecuador publish their ventures and services. This repository holds only the landing page.

## Members

- Cristofer Calero
- Alejandro Flores
- Juan Mancero
- Karina Morales
- Daniel Quiros

## Technologies

| Technology | Use |
|---|---|
| [Astro 7](https://docs.astro.build/) | Main framework, static output (SSG) |
| TypeScript | Strict typing for components, props and configuration |
| React 19 | Interactive island, loaded with a `client:*` directive |
| Tailwind CSS 4 | Styles and design tokens |
| `@astrojs/sitemap` | Sitemap for search engines |
| Vercel | Hosting, deploying from `main` |

## Requirements

- Node.js 22.23.4 or later (`node -v`)
- npm 10 or later
- Git

## Installation and local run

```bash
git clone https://github.com/NeyAlejandro-Proyectos/deber-grupo7-astro.git
cd deber-grupo7-astro
npm install
npm run dev
```

The site opens at <http://localhost:4321>.

## Build

| Command | Result |
|---|---|
| `npm run check` | Type-checks the `.astro` and `.ts` files |
| `npm run build` | Type-checks and writes the production site to `dist/` |
| `npm run preview` | Serves `dist/` locally |

## Deployment

Vercel builds the site on every push to `main`:

1. Import the repository at <https://vercel.com/new>.
2. Keep the detected settings: framework **Astro**, build command `npm run build`, output directory `dist`.
3. Press **Deploy**.

Canonical and Open Graph URLs use the production domain that Vercel provides. On another host, set the `SITE_URL` environment variable to the public URL.

## Structure

```
src/
├── assets/                Images optimized by Astro
├── components/
│   ├── islands/           React components that run in the browser
│   ├── layout/            Header, Footer, Seo
│   ├── sections/          One file per landing page section
│   └── ui/                Section, Card, Button (Props and Slots)
├── config/site.ts         Project name, metadata and navigation
├── layouts/BaseLayout.astro
├── pages/                 index, 404 and robots.txt
└── styles/global.css      Tailwind and design tokens
docs/
├── project-brief.md       Facts about UCE Trade for the page content
├── research/              Theory, sections 4.1 to 4.4
└── evidence/              Lighthouse, responsive and deployment screenshots
```

## Workflow

Each member works on a branch and opens a pull request to `main`:

```bash
git switch -c feature/hero
git add src/components/sections/Hero.astro
git commit -m "feat(hero): add title, description and call to action"
git push -u origin feature/hero
```

Run `npm run build` before every push. Merge with **Create a merge commit**, so the commits of each author stay in the history.
