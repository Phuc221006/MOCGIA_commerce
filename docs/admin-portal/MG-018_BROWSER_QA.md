# MG-018 — Browser QA & Responsive Verification Report

**Date:** 2026-12-04  
**Branch:** `feature/mg-018-product-frontend`  
**Overall Status:** `BLOCKED — UI/BUILD/RESPONSIVE PASS; BACKEND API & E2E RUNTIME BLOCKED (AWAITING CODEX MG-018 BACKEND & ADMIN_PRODUCT_API_CONTRACT.md)`

---

## 1. Build & Lint Verification

| Check | Command | Result |
| --- | --- | --- |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Production Build | `npm run build` (`next build`, Next.js 16.4.6 Turbopack) | **PASS** (`/admin/products`, `/admin/products/new`, `/admin/products/[id]`, `/admin/categories`, Storefront & existing Admin routes all built cleanly) |

---

## 2. Unmocked Runtime & Storefront Regression (Live Next.js Server `127.0.0.1:3006`, No Backend)

| Check | Result | Notes |
| --- | --- | --- |
| `/admin/products` without backend | **PASS (No crash)** | `pageErrors: []`; renders `AdminShell` error/guard state cleanly without unhandled exceptions |
| Storefront `/` (`1440x900`, `390x844`) | **PASS** | HTTP `200`, `pageErrors: []`, `scrollWidth === innerWidth` (`hasOverflow: false`) |
| Storefront `/catalog` (`1440x900`, `390x844`) | **PASS** | HTTP `200`, `pageErrors: []`, `scrollWidth === innerWidth` (`hasOverflow: false`) |
| Storefront `/cart` (`1440x900`, `390x844`) | **PASS** | HTTP `200`, `pageErrors: []`, `scrollWidth === innerWidth` (`hasOverflow: false`) |

---

## 3. UI & Responsive Verification (Playwright Chromium with Browser Route Fixture)

> **Important:** Because MG-018 backend endpoints and `ADMIN_PRODUCT_API_CONTRACT.md` do not exist yet, `/api/v1/admin/**` responses were intercepted in Playwright (`page.route`) **solely to verify UI rendering, layout, tab switching, and responsive behavior**. These checks do **not** constitute backend integration or E2E PASS.

| Page / Tab | Desktop `1440x900` | Tablet `768x1024` | Mobile `390x844` | `pageErrors` | Policy Check |
| --- | --- | --- | --- | --- | --- |
| `/admin/products` | `scrollWidth=1440`, no overflow | `scrollWidth=768`, no overflow | `scrollWidth=390`, no overflow | `0` | No hard-delete action |
| `/admin/products/new` | `scrollWidth=1440`, no overflow | `scrollWidth=768`, no overflow | `scrollWidth=390`, no overflow | `0` | Creates `DRAFT` |
| `/admin/categories` | `scrollWidth=1440`, no overflow | `scrollWidth=768`, no overflow | `scrollWidth=390`, no overflow | `0` | Archive-only |
| `/admin/products/prod-1` — Tab `Thông tin chung` | `scrollWidth=1440`, no overflow | — | — | `0` | — |
| `/admin/products/prod-1` — Tab `SKU & Biến thể` | `scrollWidth=1440`, no overflow | — | — | `0` | No inventory adjustment |
| `/admin/products/prod-1` — Tab `Hình ảnh` | `scrollWidth=1440`, no overflow | — | — | `0` | No base64 persistence |
| `/admin/products/prod-1` — Tab `Giá bán` | `scrollWidth=1440`, no overflow | — | — | `0` | VND integer, no fake promo |
| `/admin/products/prod-1` — Tab `Kiểm tra xuất bản` | `scrollWidth=1440`, no overflow | — | — | `0` | Backend-driven checklist |

### Screenshots Captured (`docs/admin-portal/screenshots/mg-018/`)
- `products-desktop-1440.png`, `products-tablet-768.png`, `products-mobile-390.png`
- `product-new-desktop-1440.png`, `product-new-mobile-390.png`
- `product-edit-general-1440.png`, `product-edit-sku-1440.png`, `product-edit-media-1440.png`, `product-edit-price-1440.png`, `product-edit-publish-1440.png`
- `categories-desktop-1440.png`, `categories-mobile-390.png`

---

## 4. Blocked Runtime Tests (Awaiting Codex MG-018 Backend)

| Test Case | Status | Blocker |
| --- | --- | --- |
| Live API CRUD for Products, Categories, SKUs, Media upload, Prices | **BLOCKED** | MG-018 backend endpoints & `ADMIN_PRODUCT_API_CONTRACT.md` not yet delivered |
| Optimistic lock `409` conflict on product update | **BLOCKED** | Requires live backend `version` check |
| Price overlap `409` conflict (`ex_sku_price_no_overlap`) | **BLOCKED** | Requires live PostgreSQL exclusion constraint & backend endpoint |
| Category cycle / in-use archive error handling | **BLOCKED** | Requires live backend validation & `guard_category_hierarchy` |
| RBAC runtime enforcement (`ADMIN`/`OPERATIONS` vs `WAREHOUSE`/`CUSTOMER_SERVICE`) | **BLOCKED** | Requires live backend endpoints |
| Storefront PDP reflecting newly published product from Admin | **BLOCKED** | Requires end-to-end DB persistence |
