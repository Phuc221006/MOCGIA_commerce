# Mộc Gia Commerce project state — MG-017B

Updated 2026-12-04 after MG-017B backend foundation implementation. This is an implementation inventory, not SRS approval or a production readiness claim. SRS v1.0 remains pending approval.

## Stack and architecture

- Backend: Java 21, Spring Boot 3.5.16, Spring Security, Spring Data JPA, PostgreSQL, Flyway, Springdoc/OpenAPI and JUnit/Testcontainers.
- Frontend: Next.js 16.4.6, React 19.3.0 and TypeScript.
- B2C single-seller modular monolith with `identity`, `catalog`, `pricing`, `inventory`, `cart`, `checkout`, `order` and `payment` packages. No admin application or separate service exists.
- MG-017B adds backend-only Admin Foundation authentication under `admin`: mandatory staff TOTP MFA, pre-auth challenge, RBAC permission discovery, admin refresh/revocation, one-time external-token bootstrap and append-only audit read API. Antigravity owns the admin frontend.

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
- Admin Foundation and Product Management are planning items only; no admin business implementation is claimed by MG-016A.
- MG-017B does not implement Product CRUD, inventory Maker-Checker execution, COD reconciliation, PII workflows or staff role/lock mutation. Those are explicitly deferred to bounded follow-up tasks.
