# MG-018E — Final Synchronized QA Report

**Date:** 2026-12-06  
**Backend Tested SHA:** `ec9bec2674aeadda991d40ce96a270a837ea11be` (`origin/feature/mg-018b-backend-recovery`, PR #12; verified running runtime on `mocgia-commerce-mg-018b` PID `60444`)  
**Frontend Tested SHA:** `3dda4e0831986d1ead0622c04d25f9362e004dc5` (merged `ec9bec2` + MG-018C/D frontend on `feature/mg-018-product-frontend`)  
**Database & Runtime:** PostgreSQL 17 (`Flyway V1–V8`, `local,demo`), Spring Boot, Next.js `16.4.6` production build, Playwright Chromium  
**Overall Status:** `FINAL PASS — ALL DEFECTS RESOLVED & FULL E2E VERIFIED`

---

## 1. Defect Resolution Verification

| Defect ID | Resolution on `ec9bec2` | Evidence |
| --- | --- | --- |
| `MG-018C-DEFECT-01` | **RESOLVED** | `GET /api/v1/admin/products` `page=0` (20 items), `page=1` (11 items, `totalItems: 31`), `q=ban` (8 items) all HTTP `200` |
| `MG-018C-DEFECT-02` | **RESOLVED** | `GET /api/v1/admin/media/assets/{filename}` HTTP `200` for guests; Storefront PDP `<img>` `naturalWidth > 0` |
| `MG-018C-DEFECT-03` | **RESOLVED** | `POST /media/{id}/cover` & `PUT /products/{id}/media/reorder` succeed and persist across page reload (`coverAndReorderPersisted: true`) |
| `MG-018C-DEFECT-04` | **RESOLVED** | `POST /skus/{id}/activate` missing dimensions returns HTTP `409` `SKU_NOT_READY` |
| `MG-018D-DEFECT-05` | **RESOLVED** | Admin-created product retains `is_demo = false` (`"f"`) in PostgreSQL and completes cart -> quote -> COD & Simulator checkout without any SQL `is_demo` modification |

---

## 2. Synchronized E2E, RBAC & Audit Verification

| Check | Result | Evidence |
| --- | --- | --- |
| Admin Product E2E (`OPERATIONS` MFA UI) | **PASS** | Category `CAT-QA-018E` -> Product `DRAFT` (`fae7fa3a-da5b-4ba8-99d7-870ef18e23e4`, `is_demo = f`) -> Valid SKU `MG-QA-018E-GOOD` activated (`200`) -> Price `15.500.000 ₫` -> `PUBLISHED` (with QA inventory `on_hand=10`) -> `ARCHIVED` |
| Media E2E | **PASS** | 2 PNGs uploaded via multipart UI -> cover & reorder persisted across reload -> guest HTTP `200` & PDP `naturalWidth > 0` |
| COD E2E (no SQL `is_demo` edit) | **PASS** | Cart `200` -> Quote `200` -> Order `MG-16691C5111954D658A77` (`201`, `CONFIRMED` / `UNPAID`) |
| Simulator E2E (no SQL `is_demo` edit) | **PASS** | Cart `200` -> Quote `200` -> Order `MG-FA38CA7FB28746A0A7C8` (`201`) -> `POST /demo/payments/{id}/events` (`status: "SUCCEEDED"`) `200` (`CONFIRMED` / `PAID`) |
| Archive & Order History Preservation | **PASS** | Product `ARCHIVED`, hidden from Storefront `/api/v1/catalog/products`; both `MG-16691C5111954D658A77` (`COD`) and `MG-FA38CA7FB28746A0A7C8` (`PAID`) preserved (`200`) |
| RBAC & MFA | **PASS** | `ADMIN` catalog/pricing read `200`, catalog write `403`; `WAREHOUSE` catalog read `200`, write `403`; `CUSTOMER_SERVICE` pricing read `200`, catalog read `403`; `CUSTOMER` `403` |
| Audit Log (`ADMIN`) | **PASS** | `39` events; `CATEGORY_CREATED`, `PRODUCT_CREATED`, `SKU_CREATED`, `SKU_ACTIVE`, `MEDIA_CHANGED`, `PRICE_CHANGED`, `PRODUCT_PUBLISHED`, `PRODUCT_ARCHIVED` present |
| Frontend Build & Responsive QA | **PASS** | `npm run lint` & `npm run build` PASS (0 errors); `768x1024` & `390x844` `hasOverflow: false`; Storefront `/`, `/catalog`, `/cart` HTTP `200`, `hasOverflow: false`, `pageErrors: []` |
