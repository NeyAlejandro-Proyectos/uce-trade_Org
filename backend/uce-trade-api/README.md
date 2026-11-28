# Spring Boot Modular Monolith (`backend/uce-trade-api`)

Single Java 21 + Spring Boot 3 **Modular Monolith** application organized into decoupled domain modules (`M1`–`M13`) following **Hexagonal Architecture (Ports & Adapters)** and **MVC** at the web inbound adapter layer (`TC-01`, `NFR-08`, `NFR-09`, `NFR-29`).

## Package Structure (`src/main/java/ec/edu/uce/trade/`)

Each domain module follows the same hexagonal layout:
- `domain/` — Domain entities, value objects, and business rules (framework-independent)
- `application/` — Use cases, application services, and inbound/outbound ports
- `adapters/in/web/` — REST controllers (MVC inbound adapters)
- `adapters/out/` — Persistence, messaging, and external service outbound adapters

### Domain Modules

- **`identity`** (`M1` – Identity & Access: `FR-01`–`FR-04`)
- **`ventures`** (`M2` – Product Command / Ventures Management: `FR-05`–`FR-07`, `FR-37`, `FR-38`)
- **`catalog`** (`M3` – Catalog Query: `FR-08`–`FR-10`)
- **`search`** (`M4` – Search: `FR-11`)
- **`interactions`** (`M5` – Interactions, Chat & Reviews: `FR-12`–`FR-14`)
- **`payments`** (`M6` – Payments: `FR-15`–`FR-18`)
- **`billing`** (`M7` – Billing: `FR-17`, `FR-19`)
- **`notifications`** (`M8` – Real-Time Notifications: `FR-20`–`FR-23`)
- **`analytics`** (`M9` – Analytics & Dashboards: `FR-24`–`FR-27`)
- **`audit`** (`M10` – Audit & Traceability: `FR-28`–`FR-30`)
- **`automation`** (`M12` – Automation Integration / n8n: `FR-32`)
- **`ai`** (`M13` – AI Integration / RAG, LLM & MCP: `FR-33`–`FR-35`, `FR-39`)

> **Note:** `M11` corresponds to the Jamstack Astro Landing Page located in `frontend/landing/`.

## GraphQL Schemas

GraphQL schemas are located in `src/main/resources/graphql/` (`UT-17`, `TC-03`).

## Build & Run

```bash
mvn clean test
mvn spring-boot:run
```
