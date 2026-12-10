# Moc Gia Commerce project state — MG-021

Updated 2026-12-10 after MG-021 backend implementation. This is an implementation inventory, not SRS approval or production readiness. SRS v1.0 remains pending approval.

MG-019 dashboard backend is implemented at `74adfa297c130acaa1f82e139b552691f5a55144`; frontend baseline is `9922be18e27d685e33a0c3974238c25029e3b310`. MG-019-C release gate remains conditional pending authenticated `/account/addresses` timeout reproduction/fix and Storefront E2E rerun.

## Stack and architecture

- Backend: Java 21, Spring Boot 3.5.16, Spring Security, Spring Data JPA, PostgreSQL, Flyway, Springdoc/OpenAPI and JUnit/Testcontainers.
- Frontend: Next.js 16.4.6, React 19.3.0 and TypeScript.
- B2C single-seller modular monolith with storefront and Admin Portal packages; no separate admin service exists.
- Admin Foundation and Product Management provide mandatory staff TOTP MFA, pre-auth challenge, RBAC, refresh/revocation, provisioning, audit read API and category/product/SKU/media/price lifecycle APIs.

## Implemented storefront scope

- Identity/account, catalog/PDP, cart, guest checkout, COD and QA/demo-only payment simulator are implemented in bounded slices.
- Homepage Collection, Catalog and PDP use the live Catalog API. Curated local WebP covers are presentation assets, not product-data fixtures.
- Server-authoritative price/quote/order snapshots, inventory reservation and verified/idempotent simulator event behavior are documented in the demo contracts.

## Database and migration

- V1 auth foundation; V2 catalog foundation; V3 opt-in demo data; V4 cart foundation; V5 existing order/payment foundation; V6 opt-in 30-product catalog and cover mappings.
- V7 admin foundation adds encrypted staff MFA enrollment, hashed one-time recovery codes and expiring MFA challenge state. V1–V6 are unchanged.
- V6 migration bytes were integrated unchanged from the catalog branch. Default/production Flyway scans remain schema-only; demo and integration runs explicitly opt in to `db/migration/demo`.
- MG-016A clean-demo evidence: 30 published products, 30 SKUs, 30 prices, 30 inventory balances and 30 local WebP covers. See `coordination/reports/MG-CATALOG-30_FINAL.md`.

## Verification and limitations

- The catalog branch report records Flyway V1–V6, catalog API, frontend build and 30-PDP media evidence on an isolated QA database.
- SRS approval, production-provider policies and production deployment remain open. No real payment or production data is used.
- MG-018G/F evidence: backend regression 99/99 pass, Admin E2E 25/25, Storefront E2E 14/14, frontend lint/build pass, runtime helper pass on backend 8083/frontend 3006, and V1–V8 validation on `mg018b_qa4`. `GET /api/v1/admin/attributes` preserves both null and non-null swatch values.
- MG-018H: PR #15 is merged into `main` at `627308d57c08f44e7a808d9982c8efbfc0850c19`; canonical runtime is verified on 8083/3006 against PostgreSQL 5432. Pre-merge canonical changes are preserved in a local backup branch/stash. PR #14 remains open/conflicting and its unique evidence is retained separately.
- MG-019 dashboard read APIs and MG-020 simple inventory APIs are present on their respective accepted feature baselines. MG-021 adds admin order list/detail, constrained fulfillment transitions, safe cancellation and manual COD reconciliation with immutable audit evidence. V10 is the only new migration; V1–V9 remain unchanged.
- Advanced inventory Maker-Checker valuation policy, carrier integration, automatic refunds, real payment and full PII masking workflow remain deferred; they are not counted as bugs.
