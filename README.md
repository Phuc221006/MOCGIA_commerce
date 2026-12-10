# Mộc Gia Commerce

[![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://www.oracle.com/java/technologies/javase/jdk21-archive-downloads.html)
[![Spring Boot 3.5.16](https://img.shields.io/badge/Spring%20Boot-3.5.16-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Next.js 16.4.6](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19.3.0](https://img.shields.io/badge/React-19.3.0-61DAFB?logo=react&logoColor=111111)](https://react.dev/)
[![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

Mộc Gia Commerce is a B2C, single-seller furniture commerce platform implemented as a modular monolith. It contains a responsive customer storefront, a staff Admin Portal, and a PostgreSQL-backed Spring Boot API.

> SRS v1.0 remains pending Product Owner approval. This repository documents the implemented development/demo scope; it does not claim production readiness or completed deployment.

## Implemented scope

### Storefront

- Customer registration, login, profile and addresses.
- Catalog, product detail pages, SKU/variant selection and pricing.
- Shopping cart, guest checkout and server-authoritative quotes.
- COD ordering with immutable order snapshots and idempotency.
- QA/demo-only Payment Simulator with verified success, failure, cancellation and retry events.
- Order confirmation, history and guest order lookup.

### Admin Portal

- Staff login with mandatory TOTP MFA, recovery codes and session controls.
- Server-side RBAC for `ADMIN`, `OPERATIONS`, `WAREHOUSE` and `CUSTOMER_SERVICE`.
- Audit event read access and security-sensitive access logging.
- Product, category, SKU, attribute, media and price management.
- Read-only business Dashboard with separated COD captured money and simulator totals.
- Inventory balances, alerts, receipts, issues, adjustment requests and approval workflow.
- Order search, filtering, detail, constrained fulfillment transitions, safe cancellation and manual COD reconciliation.

Fulfillment, payment and inventory states remain independent. A delivered COD order is not treated as paid until manual reconciliation confirms receipt. Product and SKU deletion is not part of the admin workflow.

## Technology stack

| Layer | Technology |
| --- | --- |
| API | Java 21, Spring Boot 3.5.16, Spring MVC, Spring Security, Spring Data JPA |
| Persistence | PostgreSQL 17, Flyway, JDBC/JPA validation |
| API documentation | Springdoc OpenAPI 2.10.0 |
| Storefront/Admin UI | Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind CSS 4.3.3 |
| Quality | Maven Wrapper, JUnit/Spring Boot Test, Testcontainers, ESLint, Playwright |

## Architecture

```mermaid
flowchart LR
    Browser[Customer or Staff Browser]
    UI[Next.js Storefront and Admin Portal]
    API[Spring Boot Modular Monolith\nREST API + Security + Services]
    DB[(PostgreSQL 17\nFlyway schema V1-V10)]
    Media[Managed media storage]
    Simulator[QA/Demo Payment Simulator]

    Browser --> UI
    UI --> API
    API --> DB
    API --> Media
    API --> Simulator
```

### Order lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: quote and create order
    PENDING_PAYMENT --> CONFIRMED: COD or verified simulator success
    PENDING_PAYMENT --> EXPIRED: payment window expires
    CONFIRMED --> CANCELLED: valid cancellation before shipping
    CONFIRMED --> PREPARING: admin prepares order
    PREPARING --> SHIPPING: order handed to delivery
    SHIPPING --> DELIVERED: delivery completed
    DELIVERED --> PAID: manual COD reconciliation only
    CONFIRMED --> PAID: verified non-COD payment success
```

Order status, payment status and fulfillment status are stored independently; the diagram shows the principal business path rather than every state-column combination.

## Repository structure

```text
backend/                         Spring Boot API and tests
  src/main/java/                 Controllers, services, security and DTOs
  src/main/resources/db/migration/schema/  Production-safe V1-V10 schema migrations
  src/main/resources/db/migration/demo/    Explicit opt-in demo/catalog data
frontend/                        Next.js storefront and Admin Portal
docs/                            SRS, contracts, design and technical evidence
coordination/                    Project state, roadmap, backlog and reports
scripts/                         Local QA/demo startup and provisioning helpers
```

## Local setup

Prerequisites: Windows PowerShell, JDK 21, Node.js/npm, Docker Desktop or PostgreSQL 17, and Git.

1. Start PostgreSQL. The repository's local helper expects the existing container `mocgia-dev-postgres-1` on port `5432`.
2. Set local environment variables. Keep passwords, JWT keys, MFA keys and local credential files outside Git.
3. Start the API from `backend`:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.10'
$env:SPRING_PROFILES_ACTIVE = 'local'
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:5432/mocgia'
$env:DB_USERNAME = 'mocgia'
$env:DB_PASSWORD = '<local-secret>'
$env:SERVER_PORT = '8081'
.\mvnw.cmd spring-boot:run
```

For the disposable QA/demo profile, explicitly opt into demo migrations and use a QA database:

```powershell
$env:SPRING_PROFILES_ACTIVE = 'local,demo'
$env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration/schema,classpath:db/migration/demo'
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:5432/<qa-database>'
.\mvnw.cmd spring-boot:run
```

4. Start the frontend from `frontend`:

```powershell
$env:NEXT_PUBLIC_API_BASE_URL = 'http://127.0.0.1:8081'
npm ci
npm run dev -- -p 3000
```

Open `http://127.0.0.1:3000/catalog`. The tested QA/demo helper uses backend `8083` and frontend `3006`:

```powershell
$env:MG018B_QA_DB_PASSWORD = '<local-qa-secret>'
.\scripts\START_ALL_DEMO.ps1
```

The helper validates JDK 21, starts the existing PostgreSQL container if needed, launches the built backend JAR and starts the frontend. It does not recreate the container or database. Build the backend JAR with `backend\mvnw.cmd -f backend\pom.xml package` and the frontend with `npm run build` before using the production-style helper.

## Environment configuration

The API reads `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SERVER_PORT`, `SPRING_PROFILES_ACTIVE` and the JWT/security settings configured by the active profile. The frontend reads `NEXT_PUBLIC_API_BASE_URL`. `scripts/START_ALL_DEMO.ps1` additionally accepts `MG018B_QA_DB_PASSWORD` and optional parameters such as `-DbUrl`, `-BackendPort` and `-FrontendPort`.

Use ignored local files or process environment variables. Do not commit passwords, JWT secrets, TOTP secrets, recovery codes, tokens, database dumps or uploaded private media.

## Database and migrations

Flyway migrations are separated deliberately:

- `schema/`: V1, V2, V4, V5, V7, V8, V9 and V10. These define the application schema and are the production/default migration path.
- `demo/`: V3 and V6. These seed demo content and must be explicitly opted into for local/demo or test environments.

The V6 demo catalog contains 30 products, 30 SKUs, 30 prices, inventory balances and 30 curated cover assets. Never reset a shared database to install demo data. Use a separate QA database for integration tests and validate schema-only migrations with `SPRING_FLYWAY_LOCATIONS=classpath:db/migration/schema` and out-of-order disabled.

## Security

- JWT-based API authentication with refresh/revocation controls.
- Mandatory TOTP MFA for every staff role; password-only staff sessions cannot access Admin APIs.
- Server-side RBAC and least-privilege permission checks; hiding a menu item is not authorization.
- Audit events for authentication, staff security changes, sensitive PII access and administrative mutations.
- CSRF protection for browser mutations and idempotency for order/payment/inventory operations where required.
- PII is limited in list responses and sensitive access is auditable.

## Verification evidence

The merged `main` branch includes the accepted MG-019, MG-020 and MG-021 slices. Evidence is retained in `coordination/reports/`:

- MG-021 final acceptance: backend regression 110/110, frontend lint/build and critical Admin/Storefront order flows PASS; schema-only Flyway validation covered V1, V2, V4, V5, V7, V8, V9 and V10.
- MG-020 final QA: inventory API filters, ATP invariants, idempotency, approval and RBAC checks are recorded in `MG-020E_BACKEND.md` and `MG-020_BROWSER_QA.md`.
- MG-019 final gate: Dashboard metrics, AOV rounding, RBAC and browser evidence are recorded in `MG-019_FINAL_GATE.md` and `MG-019_BROWSER_QA.md`.

Run the backend suite against an isolated PostgreSQL database:

```powershell
$env:MG_TEST_DB_URL = 'jdbc:postgresql://127.0.0.1:5432/<isolated-qa-db>'
$env:MG_TEST_DB_USERNAME = '<test-user>'
$env:MG_TEST_DB_PASSWORD = '<test-password>'
cd backend
.\mvnw.cmd test
```

For frontend checks:

```powershell
cd frontend
npm run lint
npm run build
```

## Current limitations

This is not a production release. Real payment-provider integration, automated COD settlement, carrier integration, automatic refunds, advanced fulfillment, advanced inventory operations and production observability are not implemented. Provider contracts, operational secrets, deployment topology, backup/restore, monitoring, rate limits and SRS v1.0 approval still require production hardening and Product Owner decisions. The Payment Simulator is restricted to QA/demo use.

## Production deployment roadmap

The next priority is **MG-022 Production Hardening**:

1. Approve the SRS gaps and production ADR/API/ERD decisions.
2. Define production payment, COD settlement, refund, fulfillment and inventory policies.
3. Add managed PostgreSQL, secret management, backups, migration gatekeeping and observability.
4. Complete security review, threat modeling, dependency scanning, rate-limit policy and disaster recovery drills.
5. Establish CI/CD, environment promotion, smoke tests and rollback procedures.
6. Run a Product Owner release gate before any production deployment.

## Documentation

- [Project state](coordination/PROJECT_STATE.md)
- [Roadmap](coordination/ROADMAP.md)
- [Backlog](coordination/BACKLOG.md)
- [Admin API contracts](docs/admin-portal/)
- [Technical reports](coordination/reports/)
- [System requirements](docs/SRS/MocGia_SRS_v1.0.docx)

## Screenshots

Desktop screenshots (`1440×900`, WebP, captured with clean demo data and no PII/credentials):

### Storefront

| Page | Preview |
| --- | --- |
| Homepage | ![Homepage](docs/screenshots/storefront-home.webp) |
| Product Catalog | ![Product Catalog](docs/screenshots/storefront-catalog.webp) |
| Product Detail | ![Product Detail](docs/screenshots/storefront-pdp.webp) |
| Shopping Cart | ![Shopping Cart](docs/screenshots/storefront-cart.webp) |
| Checkout | ![Checkout](docs/screenshots/storefront-checkout.webp) |

### Admin Portal

| Page | Preview |
| --- | --- |
| Admin Dashboard | ![Admin Dashboard](docs/screenshots/admin-dashboard.webp) |
| Admin Product Management | ![Admin Product Management](docs/screenshots/admin-products.webp) |
| Admin Inventory Management | ![Admin Inventory Management](docs/screenshots/admin-inventory.webp) |
| Admin Order Management | ![Admin Order Management](docs/screenshots/admin-orders.webp) |

## Author

**Phùng Khắc Phúc**
