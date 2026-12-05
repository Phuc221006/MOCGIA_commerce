# MG-CATALOG-30 Final Integration Report

Date: 2026-12-01  
Branch: `feature/catalog-30-products`  
Base: `demo/1201-checkout` at `9d2bee6`

## Scope and safety

- Forward migration `V6__catalog_30_products.sql` is in the demo Flyway location only. V1-V5 are unchanged.
- Verification used the newly created isolated database `mocgia_catalog30_finalqa` on the local QA PostgreSQL container. No production, development, or classroom-demo database was reset or modified.
- Existing seven public products retain their IDs, SKU IDs, prices, stock, and order/payment history. Their product and SKU-cover rows are updated to the verified cover from the media manifest. The old SKU-specific cover is aligned to its product cover rather than pointing at a different variant.

## Results

- Flyway V1-V6 applied and validated with JDK 21/PostgreSQL 17.12.
- Database: 30 `PUBLISHED`, 1 `DRAFT` (`don-mo`), 30 product covers, 30 distinct cover URLs, 0 incorrect SKU overrides, and ATP >= 8 for every new SKU.
- API: `/api/v1/products?page=1&pageSize=48` returns 30 products and 30 covers; search `q=sofa` returns 6; Sofa category filter returns 5; page 2 of 24 returns 6.
- Runtime: backend `http://localhost:8082` using profiles `local,demo`; frontend `http://localhost:3001` built from this branch.
- Browser: all 30 PDPs loaded their manifest-mapped local WebP cover with `naturalWidth > 0`; broken images: 0. Homepage exposed 8 unique featured product links.
- Purchase smoke: new product `sofa-lua` completed Cart -> Checkout -> simulator pending -> verified simulator success -> Confirmation. Order `MG-0A61CF726CBB4BB389BF` persisted with `PAID` / `CONFIRMED`.

## Test evidence

- `CatalogIntegrationTest`: 12 tests PASS on `mocgia_catalog30_finalqa` with JDK 21.
- Backend `mvnw -q -DskipTests package`: PASS with JDK 21.
- Frontend `npm run build`: PASS, 20/20 routes.
- Frontend photo provenance, hashes, licenses, and contact sheet: `docs/design/catalog-30/MEDIA_MANIFEST.json` and `docs/design/catalog-30/CONTACT_SHEET_30.png`.

## Remaining review

Antigravity owns the final independent visual QA pass on this 30-product runtime. No main merge or production deployment was performed.

## MG-016A stabilization evidence

- Baseline `origin/main` was `733ee81`. PR #7 merge commit `3d36638` is reachable from `origin/demo/1201-checkout`, not from `origin/main`; the missing catalog was therefore a branch-target divergence, not a missing source commit.
- `stabilization/mg-016a` integrates `origin/demo/1201-checkout` with `--no-ff`. V1–V6 migration files and existing business source were not edited; V6 is unchanged.
- Static cross-check: V6 contributes 23 new product values to the seven V3 products for 30 published products; local product covers = 30; media manifest entries = 30; catalog plan products = 30; missing local media = 0; duplicate manifest slugs = 0.
- Clean test database migration reached Flyway V6 and reported 30 published products, 35 SKUs/prices/balances and 31 distinct cover URLs (the extra draft/legacy rows are expected from V3/V6 coexistence).
- Frontend `npm run lint` passed and `npm run build` passed with 20 routes. Headless browser smoke returned HTTP 200 for `/catalog`, `/login`, `/cart`, `/checkout` and `/orders`; Catalog API `pageSize=48` returned 30 items and 30 total.
- Backend full suite was executed with no skipped tests on a new isolated database. Result: **88 tests, 0 skipped, 1 failure, 14 errors**. Flyway V1–V6 applied successfully. Failures are existing checkout/inventory test behavior (for example the concurrency test expected `on_hand=10` but observed `5` after reservation cleanup); no backend business source file changed in this catalog integration.
- `npm ci` could not complete in the stabilization worktree because the package registry/install process stalled; the verification used the already-installed dependency tree from the catalog worktree and the same lockfile. No dependency files were changed.

MG-016A is ready for review as an integration PR, but not a claim of full regression PASS until the pre-existing checkout/inventory test failures are separately triaged.
