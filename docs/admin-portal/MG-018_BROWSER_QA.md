# MG-018 — Browser QA & Responsive Verification Report

**Date:** 2026-12-05 (Updated for MG-018B)  
**Branch:** `feature/mg-018-product-frontend`  
**Overall Status:** `BLOCKED — BUILD/CONTRACT ALIGNMENT/ADMIN LOGIN+MFA/STOREFRONT PASS; LIVE PRODUCT E2E BLOCKED BY AuthSecurity.java (MG-018B-DEFECT-01)`

---

## 1. Build & Lint Verification (Post MG-018B Alignment)

| Check | Command | Result |
| --- | --- | --- |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Production Build | `npm run build` (`next build`, Next.js 16.4.6 Turbopack) | **PASS** (all `/admin/products*`, `/admin/categories`, Storefront & Admin Foundation routes compiled) |

---

## 2. Live Runtime Verification (Real PostgreSQL 17 + Spring Boot `local,demo` + Next.js `3006`)

| Check | Result | Notes |
| --- | --- | --- |
| Admin Login + TOTP MFA (`/admin/login` -> `/admin/mfa/verify` -> `/admin`) | **PASS** | Verified end-to-end with live `OPERATIONS` & `ADMIN` staff accounts |
| Storefront `/` (`1440x900`, `390x844`) | **PASS** | HTTP `200`, `pageErrors: []`, `hasOverflow: false` |
| Storefront `/catalog` (`1440x900`, `390x844`) | **PASS** | HTTP `200`, `pageErrors: []`, `hasOverflow: false` |
| Storefront `/cart` (`1440x900`, `390x844`) | **PASS** | HTTP `200`, `pageErrors: []`, `hasOverflow: false` |
| `/admin/products` live API (`GET /api/v1/admin/products`) | **BLOCKED (403 ACCESS_DENIED)** | `AuthSecurity.java` lines 80–82 omit `/api/v1/admin/products/**`, `/categories/**`, `/skus/**`, `/media/**` from `.authenticated()`, hitting `.anyRequest().denyAll()` (`MG-018B-DEFECT-01`) |

---

## 3. Blocked Runtime Tests (Awaiting `AuthSecurity.java` Fix & Multipart Storage from Codex)

| Test Case | Status | Blocker |
| --- | --- | --- |
| Live Product/Category/SKU/Price CRUD & Publish/Archive E2E | **BLOCKED** | `MG-018B-DEFECT-01` (`AuthSecurity.java` `403 ACCESS_DENIED`) |
| Multipart file upload (`Drag/drop` -> server storage) | **BLOCKED** | Backend `POST /products/{id}/media` currently accepts managed HTTPS JSON URL only; multipart storage pending Codex |
| Negative QA (`PRODUCT_DUPLICATE`, `SKU_INVALID_OR_DUPLICATE`, `PRICE_OVERLAP`, `VERSION_CONFLICT`, `CATEGORY_CYCLE`, `PUBLISH_NOT_READY`, `WAREHOUSE`/`CUSTOMER`/`pre-auth` `403`) | **BLOCKED** | `MG-018B-DEFECT-01` masks all responses with generic `403 ACCESS_DENIED` |
| Catalog Audit Log verification | **BLOCKED** | Cannot mutate catalog entities until `AuthSecurity.java` permits routes |
