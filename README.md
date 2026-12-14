# Mộc Gia Commerce

[![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://www.oracle.com/java/technologies/javase/jdk21-archive-downloads.html)
[![Spring Boot 3.5.16](https://img.shields.io/badge/Spring%20Boot-3.5.16-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Next.js 16.4.6](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19.3.0](https://img.shields.io/badge/React-19.3.0-61DAFB?logo=react&logoColor=111111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4.3.3](https://img.shields.io/badge/Tailwind%20CSS-4.3.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

Mộc Gia Commerce is a B2C, single-seller furniture commerce platform implemented as a modular monolith. It contains a responsive customer storefront, a staff Admin Portal, and a PostgreSQL-backed Spring Boot API.

> SRS v1.0 remains pending Product Owner approval. This repository documents the implemented development/demo scope; it does not claim production readiness or completed deployment.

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

## Implemented scope

### Storefront

- Customer registration, login, profile and addresses.
- Catalog, product detail pages, SKU/variant selection and pricing.
- Shopping cart, guest checkout and server-authoritative quotes.
- COD ordering with immutable order snapshots and idempotency.
- QA/demo-only Payment Simulator with verified success, failure, cancellation and retry events.
- Order confirmation, history and guest order lookup.

### Admin Portal

- Staff password login with RBAC, session controls and retained optional TOTP/recovery support.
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

### Order, fulfillment and payment lifecycle

```mermaid
flowchart LR
    subgraph O[Order status]
        P[PENDING_PAYMENT] --> C[CONFIRMED]
        P --> X[EXPIRED]
        C --> K[CANCELLED]
    end
    subgraph F[Fulfillment status]
        U[UNFULFILLED] --> R[PREPARING]
        R --> S[SHIPPING]
        S --> D[DELIVERED]
    end
    subgraph Pay[Payment status]
        U0[UNPAID] --> Y[PAID]
    end
    C -. enables fulfillment .-> U
    D -. COD reconciliation or verified payment .-> Y
```

The three subgraphs are independent database status dimensions. `DELIVERED` does not imply `PAID`; COD moves from `UNPAID` to `PAID` only after manual reconciliation.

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

From the repository root, the existing QA/demo runtime can be controlled with:

```powershell
.\scripts\START.ps1          # start existing build
.\scripts\START.ps1 -Build   # stop project listeners, rebuild backend, then start
.\scripts\STOP.ps1           # stop only project processes on ports 8083 and 3006
```

Production requires a separate database, JWT key and absolute persistent `ADMIN_MEDIA_STORAGE_PATH`; see `backend/.env.example`. These local scripts use the preserved QA database and are not deployment commands.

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

### Isolated Docker staging

Docker staging runs in its own Compose project and does not connect to `mg018b_qa4` or the existing local PostgreSQL container. The first startup creates `.env.staging` with random, untracked database/JWT/bootstrap secrets and restricts the file to the current Windows user. The stack uses a schema-only database and a local Mailpit SMTP sink. Caddy binds to loopback by default; only Caddy publishes ports, while the backend and PostgreSQL have no host ports. Browser API requests use same-origin `/api/v1`; server-rendered catalog requests use the private Compose network. The payment simulator is disabled in both the frontend build and production backend profile.

```powershell
.\scripts\START_DOCKER.ps1
.\scripts\STOP_DOCKER.ps1
```

The default staging URL is `https://localhost:8443` (Caddy uses a local internal certificate; the browser may require trusting its local CA). HTTP on `http://localhost:8088` is only a health/redirect listener. Mailpit's local-only UI is `http://127.0.0.1:8029`. PostgreSQL and managed media persist in the named volumes `mocgia_mg023a_postgres` and `mocgia_mg023a_media`. Shutdown retains volumes. Use `.env.docker.example` as a deployment variable reference; never copy its placeholders to a live service. For Google sign-in on this staging origin, register the exact authorized redirect URI `https://localhost:8443/api/v1/auth/google/callback` in the Google OAuth web client and configure its client ID/secret using the existing DPAPI-backed local helper; credentials must not be committed. Production must use a real SMTP provider with authenticated STARTTLS and an external secret manager or protected environment file.

On a fresh schema-only staging database, provision the first staff account once through `POST /api/v1/admin/auth/bootstrap` over the loopback HTTPS origin. Obtain the bootstrap token from the access-controlled local `.env.staging` file and send it only in `X-Admin-Bootstrap-Token`. Supply the staff email, name, role `ADMIN`, and a strong password using a trusted local client that does not persist request history or print the request body. The endpoint rejects bootstrap after any staff role exists. Keep the token private, remove it from the local environment after bootstrap, then sign in through `/admin/login`. Do not create a fixed/default credential or use this bootstrap procedure on a public endpoint.

To provision the fixed staging-only `warehouse.qa@mocgia.local` account after an ADMIN already exists, run `scripts\PROVISION_STAGING_WAREHOUSE.ps1` in an interactive PowerShell terminal. It launches a non-web CLI against only the `mocgia_staging` database, prompts for a password without echoing it, refuses to alter an existing account, and records `STAFF_PROVISIONED` in the audit log. This is not an HTTP endpoint and is not enabled in local, demo, QA, or production-only profiles. Keep the password in an approved local secret store; never send it through chat or commit it.

Fresh schema-only setup creates exactly one active default warehouse and initializes zero-quantity balances for any existing SKUs; it does not seed products or positive stock. Create a category/product/SKU in Admin, receive stock through `POST /api/v1/admin/inventory/receipts` as a WAREHOUSE staff member with an idempotency key, add managed product media and an effective price, then publish after readiness checks pass. Never add stock by editing database rows.

```powershell
.\scripts\BACKUP_DOCKER.ps1
.\scripts\RESTORE_DOCKER.ps1 -BackupDirectory "$env:USERPROFILE\Documents\MocGiaBackups\<backup-folder>"
```

Backups are written outside the repository and contain a PostgreSQL custom-format dump, managed media archive and SHA-256 manifest. Restore requires typing an explicit confirmation and is limited to the isolated `mocgia_staging` database and media volume. It does not restore secrets or modify the existing local runtime.

## Environment configuration

The following variables are read by the current application or startup helpers:

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DB_URL` | Backend | JDBC URL; required for production profile. |
| `DB_USERNAME` | Backend | Database username. |
| `DB_PASSWORD` | Backend | Database password; never commit it. |
| `SERVER_PORT` | Backend | HTTP port; defaults to `8081`. |
| `SPRING_PROFILES_ACTIVE` | Spring Boot/helper | `local` for development; `local,demo` only for QA/demo. |
| `SPRING_FLYWAY_LOCATIONS` | Spring Boot/helper | Schema-only by default; add the demo location explicitly for QA/demo. |
| `AUTH_JWT_SECRET` | Backend | JWT signing secret; required outside the local profile and must be at least 32 random bytes. |
| `AUTH_ADMIN_MFA_REQUIRED` | Backend | Defaults to `false` in all environments under MG-022C; optional MFA challenge can be enabled by server policy. |
| `GOOGLE_OAUTH_CLIENT_ID` | Backend | Google web OAuth client ID for customer sign-in. |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Backend | Google OAuth client secret from a secret store. |
| `GOOGLE_OAUTH_REDIRECT_URI` | Backend | Registered callback, e.g. `https://shop.example.com/api/v1/auth/google/callback`. |
| `AUTH_ALLOWED_ORIGINS` | QA/demo helper | Allowed browser origins for the running frontend. |
| `ADMIN_BOOTSTRAP_TOKEN` | Admin bootstrap | Local/QA bootstrap protection; do not expose or commit. |
| `ADMIN_MEDIA_PUBLIC_BASE_URL` | Backend/helper | Public URL prefix for managed media assets. |
| `NEXT_PUBLIC_API_BASE_URL` | Next.js | Browser-visible API base URL, such as `http://127.0.0.1:8081`. |
| `MG018B_QA_DB_PASSWORD` | `scripts/START_ALL_DEMO.ps1` and provisioning helper | Local QA password input; may alternatively be read from the ignored temp password file. |
| `POSTGRES_DB` | Docker staging | Isolated Compose database name; defaults to `mocgia_staging`. |
| `ADMIN_MEDIA_STORAGE_PATH` | Docker backend | Persistent managed-media mount inside the backend container. |
| `API_INTERNAL_BASE_URL` | Next.js server | Private backend URL used for server-side API requests; never sent to the browser. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` | Docker backend | Staging Mailpit or authenticated production SMTP connection. |
| `CADDY_SITE_ADDRESS`, `STAGING_BIND`, `STAGING_HTTP_PORT`, `STAGING_HTTPS_PORT` | Docker Compose/Caddy | Caddy host binding and site address; staging defaults to loopback. |
| `OPENAPI_ENABLED` | Production backend | Defaults to false; keep disabled on a public deployment. |

Production must use an external secret manager or process environment. Do not place secrets in `.env` files committed to the repository.

Use ignored local files or process environment variables. Do not commit passwords, JWT secrets, TOTP secrets, recovery codes, tokens, database dumps or uploaded private media.

## Database and migrations

Flyway migrations are separated deliberately:

- `schema/`: V1, V2, V4, V5, V7, V8, V9 and V10. These define the application schema and are the production/default migration path.
- `demo/`: V3 and V6. These seed demo content and must be explicitly opted into for local/demo or test environments.

The V6 demo catalog contains 30 products, 30 SKUs, 30 prices, inventory balances and 30 curated cover assets. Never reset a shared database to install demo data. Use a separate QA database for integration tests and validate schema-only migrations with `SPRING_FLYWAY_LOCATIONS=classpath:db/migration/schema` and out-of-order disabled.

## Security

- JWT-based API authentication with refresh/revocation controls.
- Staff may sign in with email/password in local and production under the MG-022C Product Owner decision. Password-only tokens carry `admin_mfa=false`; optional MFA data remains stored for future use. The client cannot choose the policy.
- Customer Google sign-in uses OIDC authorization code, state, nonce and PKCE. A verified Google identity creates a CUSTOMER account; an email collision with an existing password account is rejected instead of auto-linked. Register a Google web OAuth client and supply its secret outside Git. Existing email/password login remains available.
- Server-side RBAC and least-privilege permission checks; hiding a menu item is not authorization.
- Audit events for authentication, staff security changes, sensitive PII access and administrative mutations.
- CSRF protection for browser mutations and idempotency for order/payment/inventory operations where required.
- PII is limited in list responses and sensitive access is auditable.

## Verification evidence

The merged `main` branch includes the accepted MG-019, MG-020 and MG-021 slices. Evidence is retained in `coordination/reports/`:

- MG-021 final acceptance: `coordination/reports/MG-021_FINAL_ACCEPTANCE.md` records P0/P1 open = 0, backend regression 110/110, frontend lint/build PASS, critical Admin/Storefront order flows PASS and schema-only Flyway validation for V1, V2, V4, V5, V7, V8, V9 and V10.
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

**MG-022 Production Hardening → Docker & Staging → Go Live**

- **Production Hardening:** approve SRS gaps and policies; complete threat modeling, secrets, backups, observability, migration gates and release acceptance.
- **Docker & Staging:** build reproducible images, managed PostgreSQL integration, CI/CD promotion, isolated smoke/regression tests and rollback procedures.
- **Go Live:** execute the Product Owner release gate and deploy only after payment, COD settlement, fulfillment, refund and operational decisions are approved.

## Documentation

- [Project state](coordination/PROJECT_STATE.md)
- [Roadmap](coordination/ROADMAP.md)
- [Backlog](coordination/BACKLOG.md)
- [Admin API contracts](docs/admin-portal/)
- [Technical reports](coordination/reports/)
- [System requirements](docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx)

## Author

[Phùng Khắc Phúc](https://github.com/Phuc221006)
