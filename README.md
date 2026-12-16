# UCE Trade

**UCE Trade** is a multi-platform community marketplace designed for the Universidad Central del Ecuador (UCE). It connects student entrepreneurs (**UCE Students**) who publish ventures and services with buyers (**UCE Clients**) and platform moderators (**UCE Admins**).

---

## 🏗️ Architecture & Tech Stack

- **Monorepo Orchestration:** **Turborepo** (`package.json` + `turbo.json` at repository root) coordinating `build`, `lint`, `test`, and `dev` across all frontend workspaces.
- **Frontend (`frontend/`):**
  - **Landing Page (`frontend/landing/` — `M11`):** Static Jamstack informative portal built with **Astro** and connected to **Contentful** as the Headless CMS (`FR-31`, `NFR-06`, `UT-13`).
  - **Web Application (`frontend/web-app/`):** Responsive **React 19 + Vite PWA** + TanStack Query + MUI + Tailwind CSS, packaged for Web, Desktop (**Tauri**), and Mobile (**Capacitor**) (`FR-36`), instrumented with **Sentry**. Organized into a **Module Federation Shell + 4 Micro-Frontends** (`shell`, `mf-marketplace`, `mf-chat`, `mf-seller`, `mf-admin` — `NFR-20`) following **MVVM** (`NFR-29`) and **Atomic Design** inside `src/components/`, plus a client-side **WebAssembly** image compressor (`wasm-image-compressor` — `NFR-21`).
- **Edge, Load Balancing & High Availability (`infra/api-gateway/` & `infra/`):**
  - **Cloudflare Edge & Load Balancing (Nginx / AWS ELB):** Handles DNS, WAF, DDoS protection, and HTTPS/TLS termination (`NFR-02`) on `ucetrade.me`, routing traffic across **at least 2 instances** of the backend modular monolith with active `/actuator/health` checks to guarantee **≥ 99% availability** (`NFR-13`, `NFR-24`).
  - **API Gateway (`infra/api-gateway/`):** Nginx reverse proxy / API gateway single entry point handling routing, CORS, token forwarding, and load balancing across API replicas (`NFR-11`).
- **Backend Modular Monolith (`backend/uce-trade-api/`):**
  - Single **Java 21 + Spring Boot 3** application organized into domain modules (`M1`–`M13`) under `src/main/java/ec/edu/uce/trade/` following **Hexagonal Architecture (Ports & Adapters)** with **MVC** REST controllers in `adapters/in/web/` (`TC-01`, `NFR-08`, `NFR-09`, `NFR-29`).
  - Exposes REST (`/api/v1/...`), GraphQL (`/graphql`, schemas in `src/main/resources/graphql/`), and **WebSocket + STOMP (`/ws`)** endpoints (`TC-03`, `NFR-04`, `UT-17`).
  - Integrates mandatory AI capabilities (`M13`): semantic search via **RAG** (`FR-33`, `FR-39`), **LLM** assistant (`FR-34`), and runtime **MCP** server integration (`FR-35`).
- **Identity, Messaging, Automation & Observability (ODD):**
  - **Keycloak (`infra/keycloak/`):** OAuth 2.0 / OIDC identity provider managing `UCE_ADMIN`, `UCE_STUDENT` (`@uce.edu.ec`), and `UCE_CLIENT` roles (`FR-01`–`FR-03`, `NFR-01`).
  - **RabbitMQ:** Single AMQP event bus decoupling Command (write) and Query (read) modules (`NFR-07`, `NFR-08`).
  - **n8n (`M12`):** Business process automation for asynchronous PDF invoice emails and auditing (`FR-17`, `FR-32`).
  - **Observability-Driven Development (ODD):** **Sentry** (real-time exception & performance tracking in React and Spring Boot) + **Site24x7** (external 99% uptime monitoring and alerting).
- **Polyglot Persistence Layer (`NFR-10`) & External Storage:**
  - **PostgreSQL 16 + `pgvector`:** Core ACID transactional tables, Stripe billing records, append-only `audit_logs` (`NFR-05`), Medallion analytics layers (`Bronze`, `Silver`, `Gold` — `FR-27`), and `pgvector` embeddings for mandatory RAG semantic search (`FR-33`, `FR-39`).
  - **MongoDB 7:** Real-time chat history (`conversations`, `chat_messages`) and user notifications inbox (`notifications`).
  - **Elasticsearch 8:** Sub-200ms predictive search and catalog indexing (`venture_search_index`).
  - **Redis 7:** Distributed caching (`catalog:featured`, `config:commission:current`) and WebSocket + STOMP session state.
  - **AWS S3 (Object Storage):** Stores WASM-compressed binary files (venture gallery images, user avatars, and generated PDF invoices), while PostgreSQL stores only their URLs.

---

## 📂 Repository Structure

```text
uce-trade_Org/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                              # CI: Monorepo verification, Turborepo, Maven, Docker Compose, E2E, k6 & OWASP ZAP
│   │   └── cd.yml                              # CD: Multi-Stage Docker Build, Push to Docker Hub & VPS Rollout
│   └── pull_request_template.md                # Standardized Pull Request checklist
├── .gitignore                                  # Ignore rules for Java, Node, Turborepo, Docker, and IDEs
├── README.md                                   # Project overview, folder structure, setup guide & GitHub rules
├── package.json                                # Root monorepo configuration (workspaces + Turborepo scripts)
├── turbo.json                                  # Turborepo task pipeline (build, lint, test, dev, clean)
│
├── frontend/
│   ├── landing/                                # Astro + Contentful Jamstack landing page (M11, UT-13)
│   │   └── src/
│   │       ├── lib/contentful.ts               # Contentful CMS client config
│   │       └── pages/index.astro               # Landing entry page
│   │
│   └── web-app/                                # React 19 + Vite PWA (Web, Tauri Desktop, Capacitor Mobile)
│       ├── shell/                              # Module Federation Host App
│       │   └── src/                            # Standard MVVM + Atomic Design folder structure
│       │       ├── config/
│       │       ├── components/                 # View (MVVM) — Atomic Design (aligned with Figma)
│       │       │   ├── atoms/
│       │       │   ├── molecules/
│       │       │   ├── organisms/
│       │       │   └── templates/
│       │       ├── pages/                      # View (MVVM)
│       │       ├── hooks/                      # ViewModel (MVVM)
│       │       ├── api/                        # Model (MVVM)
│       │       ├── model/                      # Model (MVVM)
│       │       ├── assets/
│       │       ├── test/
│       │       ├── storybook/
│       │       ├── modules/
│       │       ├── utils/
│       │       └── styles/
│       ├── mf-marketplace/src/                 # Same MVVM + Atomic Design src/ structure
│       ├── mf-chat/src/                        # Same MVVM + Atomic Design src/ structure
│       ├── mf-seller/src/                      # Same MVVM + Atomic Design src/ structure
│       ├── mf-admin/src/                       # Same MVVM + Atomic Design src/ structure
│       └── wasm-image-compressor/              # Client-side WebAssembly image compressor (NFR-21)
│
├── backend/
│   └── uce-trade-api/                          # Spring Boot 3 Modular Monolith (Maven)
│       ├── pom.xml
│       └── src/
│           ├── main/java/ec/edu/uce/trade/     # Hexagonal Architecture modules (M1-M10, M12-M13)
│           │   └── <module>/                   # identity, ventures, catalog, search, interactions, payments,
│           │       │                           # billing, notifications, analytics, audit, automation, ai
│           │       ├── domain/                 # Entities, value objects & business rules
│           │       ├── application/            # Use cases & inbound/outbound ports
│           │       └── adapters/
│           │           ├── in/web/             # REST controllers = MVC (C4, NFR-29)
│           │           └── out/                # Persistence, messaging & external adapters
│           └── main/resources/graphql/         # GraphQL schemas (UT-17)
│
└── infra/
    ├── api-gateway/                            # Nginx API Gateway (routing, CORS, token forwarding, load balancing)
    ├── docker-compose.yml                      # Base stack (PostgreSQL+pgvector, Mongo, Redis, RabbitMQ, Keycloak)
    ├── docker-compose.dev.yml                  # Local development overrides
    └── keycloak/realm-export.json              # Keycloak realm definitions
```

---

## 🚀 How to Run the Project Locally

### 1. Prerequisites

- **Docker** & **Docker Compose** (v2.20+)
- **Java JDK 21+** & **Maven 3.9+**
- **Node.js 20 LTS+** & **npm 10+** (Turborepo runs from the monorepo root)

### 2. Clone the Repository

```bash
git clone [https://github.com/NeyAlejandro-Proyectos/uce-trade_Org.git](https://github.com/NeyAlejandro-Proyectos/uce-trade_Org.git)
cd uce-trade_Org
```

### 3. Start the Infrastructure Containers (Docker Compose)

Start PostgreSQL (`pgvector`), MongoDB, Redis, RabbitMQ, and Keycloak (with automatic realm import):

```bash
# Start local development stack with dev overrides
docker compose -f infra/docker-compose.yml -f infra/docker-compose.dev.yml up -d

# Check container status
docker compose -f infra/docker-compose.yml ps
```

- **PostgreSQL:** `localhost:5432` (DB: `ucetrade_dev`, User: `ucetrade`)
- **MongoDB:** `localhost:27017`
- **Redis:** `localhost:6379`
- **RabbitMQ Management UI:** `http://localhost:15672` (`guest` / `guest`)
- **Keycloak Admin Console:** `http://localhost:8080` (`admin` / `admin`, Realm: `uce-trade`)

### 4. Run Frontend Workspaces via Turborepo (Monorepo Root)

```bash
# Install monorepo dependencies (including Turborepo)
npm install

# Run build, lint, and test across all frontend workspaces
npm run build
npm run lint
npm run test

# Start development servers
npm run dev
```

### 5. Build & Run Backend Modular Monolith (`backend/uce-trade-api`)

```bash
cd backend/uce-trade-api
mvn clean test
mvn spring-boot:run
```

---

## 🌿 Branching Strategy, GitHub Rules & Conventional Commits

### Branching Model (Simplified GitFlow — `UT-76`)

1. **`main` (Production):** Protected branch containing production-ready releases. Every weekly sprint reaches `main` via an approved Pull Request before Thursday at 6:00 PM on demo day (`NFR-18`).
2. **`develop` (Integration & QA):** Primary integration branch deployed automatically to the QA/Staging environment.
3. **`feature/UT-<id>-<short-description>`:** Feature branches created from `develop` linked to a Jira issue key (e.g., `feature/UT-75-src-folder-structure`).
4. **`hotfix/UT-<id>-<short-description>`:** Emergency production fixes branched from `main` and merged into both `main` and `develop`.

### GitHub Repository Protection Rules (`UT-78`)

Both `main` and `develop` are protected via GitHub Branch Protection / Rulesets:
- **No direct pushes** allowed to `main` or `develop`.
- **Pull Request required** using `.github/pull_request_template.md`.
- **At least 1 peer approval** required before merging (`UT-77`).
- **CI status checks must pass** (`1. Build, Lint & Unit Tests`) before merging.

### Conventional Commits Specification (`UT-77`)

All commit messages and Pull Request titles must follow the **Conventional Commits** specification and reference the Jira ticket key (`UT-XX`):

```text
<type>(<UT-ID>): <short imperative summary in English>
```

| Commit Type | When to Use | Example |
| :--- | :--- | :--- |
| **`feat`** | New feature or user story implementation | `feat(UT-75): create src folders in shell and micro-frontends` |
| **`fix`** | Bug fix in frontend, backend, or infrastructure | `fix(UT-20): resolve Stripe sandbox refund commission reversal` |
| **`docs`** | Documentation updates (`README.md`, comments, API docs) | `docs(UT-79): document monorepo folder structure and GitHub rules` |
| **`ci`** | GitHub Actions workflows, Docker Hub, or CD scripts | `ci(UT-80): run Turborepo and Maven checks in CI workflow` |
| **`test`** | Adding or updating unit, functional, E2E, or k6 load tests | `test(UT-21): add Playwright E2E checkout test and k6 script` |
| **`refactor`** | Code restructuring without changing external behavior | `refactor(UT-81): organize uce-trade-api into hexagonal modules` |
| **`chore`** | Build scripts, dependency bumps, or configuration files | `chore(UT-80): add Turborepo package.json and turbo.json at root` |
