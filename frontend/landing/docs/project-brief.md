# UCE Trade: project brief

Facts for the landing page content, checked against the code of [uce-trade_Org](https://github.com/NeyAlejandro-Proyectos/uce-trade_Org) (branch `release/sprint-4`, December 22, 2026). Write each section in your own words.

## What it is

A community marketplace for the Universidad Central del Ecuador (UCE). Three roles:

- **UCE Student:** publishes ventures and services.
- **UCE Client:** looks for them and buys.
- **UCE Admin:** moderates the platform.

## Problem

Student entrepreneurs have no dedicated place to show what they sell to the university community, and buyers have no single place to find it. This is the premise of the project, not a measured result: do not add figures without a source.

## Working today

Only these can be described in the present tense.

- Student sign-up and login with Keycloak (OAuth 2.0 / OpenID Connect)
- View and edit the user profile
- Create, edit, list and delete the student's own ventures: title, description, category and price
- Platform commission and estimated net earnings shown before the venture is submitted
- New and edited ventures wait in `PENDING` status for review
- Email alert to the administrator when user data changes, with an n8n workflow

## Planned

Label these as "Coming soon".

- Administrator approval of ventures
- Public catalog and search
- Chat between buyers and sellers
- Online payments and invoices
- AI search and assistant

## Technologies in use

| Area | Technologies |
|---|---|
| Web app | React 19, TypeScript, Vite, MUI, TanStack Query |
| Desktop and Android builds | Tauri, Capacitor |
| Backend | Java 21, Spring Boot, Flyway |
| Data | PostgreSQL 16 |
| Identity | Keycloak |
| Automation | n8n |
| Infrastructure | Docker, Nginx, GitHub Actions |

MongoDB, Redis and RabbitMQ are configured in Docker Compose, but the backend does not use them yet. Elasticsearch, Stripe and Contentful are planned.

## Identity

- Navy `#0d2149`, gold `#efb034`, font Nunito. Already set in `src/styles/global.css`: use the classes `text-brand`, `bg-brand`, `bg-accent`.
- Gold only for backgrounds and details. As text on white it is not readable.
- Name, description and links come from `src/config/site.ts`.
