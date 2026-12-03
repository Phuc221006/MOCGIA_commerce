# MG-CATALOG-30 — ASSET CURATION & FRONTEND QA REPORT

- **Nhánh Frontend & Assets:** `feature/catalog-30-frontend` (forked từ `0694f42` / `feature/catalog-30-products`)
- **Task ID:** `MG-CAT30-FE` (phụ thuộc tích hợp backend V6 `MG-A220BEDD` do Codex sở hữu)
- **Tài sản ảnh bàn giao:**
  - 30 ảnh sản phẩm `4:5` (`800×1000` WebP) tại `frontend/public/images/products/<slug>.webp` (không bao gồm bản nháp `don-mo`)
  - 4 ảnh editorial trang chủ tại `frontend/public/images/editorial/{hero,room-living,room-dining,story}.webp`
  - Manifest đầy đủ (`remoteUrl`, `localSrc`, `sourcePage`, `author`, `license`, `origSha256`, `webpSha256`, `alt`, `800×1000`): [MEDIA_MANIFEST.json](./MEDIA_MANIFEST.json) · [MEDIA_MANIFEST.md](./MEDIA_MANIFEST.md)
  - Contact Sheet trực quan 30 sản phẩm: [CONTACT_SHEET_30.png](./CONTACT_SHEET_30.png)

## 1. Kết quả kiểm thử đã xác minh (Observed Results)

| Hạng mục | Lệnh / Phiên bản | Kết quả thực tế |
| --- | --- | --- |
| **Chống trùng lặp & tính toàn vẹn 30 ảnh** | `select_30.py` + `download_and_webp.cjs` + `build_outputs.cjs` | **PASS:** 30/30 ảnh gốc HTTPS tải HTTP 200; **30 SHA-256 gốc khác nhau** và **30 SHA-256 WebP khác nhau**; tỷ lệ chuẩn `800×1000` (`4:5`); đã duyệt trực quan toàn bộ trên `CONTACT_SHEET_30.png`. |
| **Frontend ESLint** | `npm.cmd run lint` (`task-1007`) | **PASS:** `0` errors, `0` warnings. |
| **Frontend Production Build** | `npm.cmd run build` (`task-1008`) | **PASS:** Compiled `1146ms`, TypeScript `3.2s`, **20/20 routes** (`/` streaming Partial Prerender `<Suspense>`). |
| **Playwright Chromium E2E & Tỷ lệ ảnh (`4:5`)** | `qa_catalog30_fe.cjs` (`task-1013` trên build `task-1008` + backend `8082` baseline `7` sản phẩm) | **PASS 7/7 checks:**<br>- `HOME-DESKTOP` (`homeCards: 7`, `totalImgs: 11`, `brokenCount: 0`, `ratio: 0.8`, `objectFit: cover`, `viewAllHref: /catalog`)<br>- `HOME-MOBILE` (`390×844` không tràn ngang)<br>- `HOME-SEARCH-TO-CATALOG` (submit `#product-search` `"sofa"` điều hướng `/catalog?q=sofa`, `sofaCount: 2`)<br>- `CATALOG-CARDS` (`brokenCount: 0`, `ratio: 0.8`, `objectFit: cover`)<br>- `PDP-GALLERY` (`ban-tra-may`, `brokenCount: 0`, `ratio: 0.8`, `objectFit: cover`)<br>- `CART-THUMBS` (`brokenCount: 0`, `ratio: 0.8`, `objectFit: cover`)<br>- `CHECKOUT-ORDER-THUMBS` (`brokenCount: 0`, `ratio: 0.8`, `60×75` ở Checkout & Order Snapshot)<br>- Console errors: `0`. |
| **Accessibility Audit (WCAG 2.2 AA)** | Axe Core (`task-1013`) | **PASS:** **`0` vi phạm** trên cả 5 route (`/`, `/catalog`, `/products/ban-tra-may`, `/cart`, `/orders/[orderNumber]`). |

## 2. Phạm vi chờ tích hợp Backend V6 (`MG-A220BEDD`)

- Backend runtime hiện trên cổng `8082` tại thời điểm chạy `task-1013` đang phục vụ **7** sản phẩm công khai (`BE_8082_TOTAL: 7`).
- Sau khi Codex tích hợp [MEDIA_MANIFEST.json](./MEDIA_MANIFEST.json) vào Flyway `V6__catalog_30_products.sql` trên `feature/catalog-30-products`, cần chạy lại một lượt kiểm thử runtime xác nhận đủ **30** sản phẩm công khai (`pageSize=8` trên `/` hiển thị đúng 8 card, `/catalog` hiển thị tổng `30 sản phẩm`, 30/30 PDP mở `200`, thêm giỏ và checkout mẫu với SKU mới).
