# MG-018G Browser QA Report

Date: 2026-12-07
Frontend: `http://127.0.0.1:3006`
Backend: `http://127.0.0.1:8083` (`5a8f914dc2d1f9c4782c29acb39446eaa404ddc8`)
Tool: Playwright Chromium (`@playwright/test` 1.65.1)

## 1. Pre-Fix Runtime Finding

Initial browser QA against the running `127.0.0.1:3006` server showed all client-side API actions (`Thêm vào giỏ hàng`, `/register`, `/admin/login`) failing with `Failed to fetch` because the running `.next` build had `http://localhost:8081` inlined instead of `http://127.0.0.1:8083`. Rebuilding with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083` and restarting `3006` resolved all client-side API connectivity.

## 2. Post-Fix Playwright E2E Results (14/14 PASS)

| # | Test Case | Expected | Observed | Status |
|---|---|---|---|---|
| 1 | Storefront Homepage (`/`) | 8 featured products, all images loaded (`naturalWidth > 0`) | `h1="Một khoảng yênđể trở về."`, `cards=8`, `brokenImgs=0` | PASS |
| 2 | Catalog Search (`#product-search` -> `/catalog?q=sofa`) | Navigates to `/catalog?q=sofa` and filters results | `summary="6 sản phẩm"` | PASS |
| 3 | Catalog Listing & Sort Auto-Submit (`/catalog`) | 30 products, pagination present, `sort=price_asc` auto-submits | `summary="30 sản phẩm"`, `pagination=true`, URL updated | PASS |
| 4 | Product Detail Page (`/products/don-vai-may`) | Product title & images load (`naturalWidth > 0`) | `title="Đôn vải Mây"`, `brokenImgs=0` | PASS |
| 5 | Cart Add & Reload Persistence (`/cart`) | `POST /api/v1/cart/items` 200, persists across reload | `200`, `before="Giỏ hàng (1)"`, `after="Giỏ hàng (1)"` | PASS |
| 6 | Guest Checkout COD (`/checkout` -> `/orders/MG-...`) | Order confirmed (`CONFIRMED` / `UNPAID`) | `url=/orders/MG-2CAD4FBCA47047C6A76F`, status `Đã xác nhận` | PASS |
| 7 | Customer Register & Verify Email (`/register`, `/verify-email`) | Account created & verified via `devVerificationToken` | Verified `qa.cust.*@example.com` | PASS |
| 8 | Customer Login (`/login` -> `/account`) | Authenticated redirect to `/account` | Redirected to `/account` | PASS |
| 9 | Account Address CRUD & Reload Persistence (`/account/addresses`) | Address saved and persists after page reload | `QA Recipient` present after reload | PASS |
| 10 | Customer Checkout Simulator (`SUCCEEDED`) & Order History (`/orders`) | Order transitions to `PAID` and appears in `/orders` | `Thanh toán thành công` + row in `.order-list` | PASS |
| 11 | Admin Unauthenticated Redirect (`/admin` -> `/admin/login`) | Redirects to `/admin/login` | Redirected to `/admin/login` | PASS |
| 12 | Admin Customer RBAC Denial (`/admin/login` with customer account) | `403 ADMIN_ACCESS_DENIED` -> `/admin/forbidden` | `h1="Không có quyền truy cập"` | PASS |
| 13 | Responsive Mobile (`390x844`) | Zero horizontal overflow on `/` and `/catalog` | `homeOverflow=false`, `catalogOverflow=false` | PASS |
| 14 | Responsive Tablet (`768x1024`) | Zero horizontal overflow on `/` and `/catalog` | `homeOverflow=false`, `catalogOverflow=false` | PASS |

## 3. Console & Network Health

- Uncaught `pageerror`: `0`
- HTTP `5xx` responses: `0`
- Console errors: Only expected `401` (guest `/auth/refresh` probe) and `403` (customer RBAC negative test on `/admin/login`).

## 4. Authenticated Staff Admin Note

Per policy, Product Owner credentials/MFA (`owner@mocgia.local`, `operations@mocgia.local`) were not used. Authenticated backend Admin CRUD and the new category/metadata paths were verified by `AdminProductIntegrationTest` (4/4) with an MFA-complete OPERATIONS principal; the full suite is 98/98. A live browser staff session still requires Antigravity's independent non-PO QA credential/MFA handoff; it is not claimed here without that evidence.
