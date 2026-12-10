# Mộc Gia Commerce — Project State

Updated 2026-12-11 against `main` at `325e009` after PR #18 merged. This file records implementation evidence, not SRS approval or production readiness. SRS v1.0 remains pending Product Owner approval.

## Baseline

- Canonical branch: `main`.
- Latest merged slice: MG-021 Simple Order Management and COD, PR #18.
- Database migrations on main: schema V1, V2, V4, V5, V7, V8, V9, V10; demo V3 and V6 remain explicit opt-in data migrations.
- Canonical workspace policy remains enabled; no additional project copies or worktrees are required.

## Stack and architecture

- Backend: Java 21, Spring Boot 3.5.16, Spring Security, Spring Data JPA, PostgreSQL 17, Flyway, Springdoc OpenAPI 2.10.0.
- Frontend: Next.js 16.4.6, React 19.3.0, TypeScript and Tailwind CSS 4.3.3.
- Quality: Maven Wrapper, JUnit/Spring Boot Test, Testcontainers, ESLint and Playwright.
- Architecture: B2C single-seller modular monolith with one Spring Boot API, PostgreSQL persistence, storefront UI and Admin Portal.

## Implemented capability inventory

- Storefront: identity, profile, addresses, catalog/PDP, SKU pricing, cart, guest checkout, COD, QA/demo Payment Simulator, order confirmation/history and guest lookup.
- Admin Foundation: staff MFA, recovery flow, session/revocation controls, RBAC, provisioning and audit log access.
- Product Management: categories, product lifecycle, SKU/attributes, managed media, cover/reorder and price history.
- MG-019 Dashboard: read-only KPI, sales trend, order status, top products, recent orders and inventory alerts with role-specific access.
- MG-020 Inventory: balances, summary/low-stock visibility, receipts, issues, adjustment requests, approval/rejection, ATP protection, idempotency and audit history.
- MG-021 Orders: admin list/search/filter/detail, constrained fulfillment status transitions, safe cancellation, manual COD reconciliation, PII access audit and dashboard captured-COD date semantics.

## Verification evidence

- MG-019 final gate evidence: `coordination/reports/MG-019_FINAL_GATE.md` and `MG-019_BROWSER_QA.md`.
- MG-020 final QA evidence: `coordination/reports/MG-020E_BACKEND.md` and `MG-020_BROWSER_QA.md`.
- MG-021 final acceptance: `coordination/reports/MG-021_FINAL_ACCEPTANCE.md`; backend 110/110 PASS, frontend lint/build PASS, Admin/Storefront order flows PASS and schema-only Flyway validation PASS.
- Catalog demo evidence: `coordination/reports/MG-CATALOG-30_FINAL.md`; V6 contains 30 products, SKUs, prices, balances and curated covers.

## Known limitations

- No real payment-provider integration, automated COD settlement, automatic refunds or carrier integration.
- No advanced fulfillment, warehouse transfer, batch/serial tracking or production-grade inventory operations.
- Production secrets, managed infrastructure, observability, backup/restore, deployment automation and operational policies remain to be hardened.
- SRS approval and any material provider/business policy decisions remain open.

## Next priority

**MG-022 Production Hardening** — convert the verified local/demo implementation into a reviewed production deployment plan and release gate without claiming deployment readiness prematurely.
