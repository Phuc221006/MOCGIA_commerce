# Mộc Gia Commerce

B2C single-seller furniture storefront built as a modular monolith. SRS v1.0 is the source of truth and remains pending approval; this repository does not claim product or production sign-off.

## Current scope

- Spring Boot backend with identity, catalog, pricing, inventory, cart, checkout, order, payment-demo and Admin Foundation/Product Management modules.
- Next.js storefront plus Admin Portal for catalog/PDP, cart, guest checkout, COD, QA/demo-only payment simulator and staff MFA/RBAC workflows.
- PostgreSQL with Flyway schema migrations and explicit opt-in demo migrations.
- Catalog demo content: 30 published products, 30 SKUs, 30 prices, 30 inventory balances and 30 curated local WebP covers from V6.
- Server-authoritative prices, quotes, order snapshots, inventory reservations and verified/idempotent simulator events.
- No real PSP, production deployment, marketplace, native app, AR/3D feature, carrier integration, automatic refund or advanced inventory workflow is included.

## Prerequisites

- Windows PowerShell, JDK 21, Maven Wrapper, Node.js/npm and PostgreSQL 17 (or the project QA container).
- Never commit credentials. Use environment variables or an ignored local environment file.

## Start the backend

From `backend`:

```powershell
$env:SPRING_PROFILES_ACTIVE = "local,demo"
$env:SPRING_FLYWAY_LOCATIONS = "classpath:db/migration/schema,classpath:db/migration/demo"
.\mvnw.cmd spring-boot:run
```

The one-command QA/demo helper uses JDK 21, profile `local,demo`, backend `8083` and frontend `3006`:

```powershell
$env:MG018B_QA_DB_PASSWORD = Get-Content "$env:TEMP\mg018b_qa_pass.tmp" -Raw
.\scripts\START_ALL_DEMO.ps1
```

It starts the existing PostgreSQL container without recreating it, validates the catalog endpoint, and opens `http://127.0.0.1:3006/admin/login`. The demo migration is opt-in; production/default Flyway scans must not include `db/migration/demo`.

## Start the frontend

From `frontend`:

```powershell
$env:NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:8083"
npm ci
npm run dev -- -p 3006
```

Open `http://localhost:3006/catalog` or `/admin/login`. Production checks use `npm run lint` and `npm run build`.

## Database and tests

Use a fresh, isolated test database for integration tests; do not reset or delete an existing database. Set `MG_TEST_DB_URL`, `MG_TEST_DB_USERNAME` and `MG_TEST_DB_PASSWORD` to that database, then run from `backend`:

```powershell
$env:MG_TEST_DB_URL = "jdbc:postgresql://127.0.0.1:55433/mocgia_catalog30_finalqa"
$env:MG_TEST_DB_USERNAME = "<local-test-user>"
$env:MG_TEST_DB_PASSWORD = "<local-test-password>"
.\mvnw.cmd -q test
```

Integration tests are enabled only when `MG_TEST_DB_URL` is present. The test profile applies `classpath:db/migration/schema,classpath:db/migration/demo`; the clean database must report V1–V6 and 30 catalog rows.

## Architecture and contracts

Backend source is under `backend/src/main/java/com/mocgia/commerce`. Frontend source is under `frontend/src`. Database authority is in `backend/src/main/resources/db/migration`; V1–V5 are existing schema/data history and V6 is demo catalog content only. API contracts and design evidence are under `docs/api`, `docs/data`, `docs/design` and `coordination/reports`.

Checkout creates a server-priced order. COD completes as an unpaid confirmed order; simulator payment is QA/demo-profile-only, creates a pending attempt, and changes order/payment/reservation state only after a verified backend event. Admin order management keeps order, payment and fulfillment states independent; delivered COD orders require manual reconciliation before becoming PAID. Retry creates a new eligible attempt and never changes COD into online payment.

## Delivery planning

Admin Foundation, Product Management, Dashboard read APIs, simple Inventory Management and MVP Order Management/COD reconciliation are implemented on feature branches with mandatory staff MFA, server-side RBAC and audit events. Advanced inventory approvals, carrier integration, automatic refunds and real payment remain deferred. See `coordination/ROADMAP.md`, `coordination/BACKLOG.md` and `coordination/PROJECT_STATE.md`.

## MG-018H release checkpoint

PR #15 (`integration/mg-018g`) is merged into `main` at `627308d57c08f44e7a808d9982c8efbfc0850c19`, with accepted evidence of backend 99/99, Admin E2E 25/25 and Storefront E2E 14/14. The canonical workspace is `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`; pre-merge local changes are preserved in the local backup branch/stash. The verified demo runtime is backend `8083`, frontend `3006`, PostgreSQL `5432`; PR #14 remains open/conflicting and is not merged.
