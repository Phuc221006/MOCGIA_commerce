# MG-019B Frontend Implementation Report

Date: 2026-12-08
Workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`
Branch: `feature/mg-019a-admin-dashboard`
Backend SHA: `74adfa297c130acaa1f82e139b552691f5a55144`

## 1. Implemented Files

- `frontend/src/lib/admin-dashboard-api.ts`: Typed client for `/api/v1/admin/dashboard/{summary,sales-trend,order-status,top-products,recent-orders,inventory-alerts}` using `adminRequest` (in-memory JWT + silent refresh on 401 + 403/409 error mapping) and `formatVnd()` helper.
- `frontend/src/components/admin/dashboard/DashboardClient.tsx`: Role-aware business dashboard with:
  - Date-range selector (`7 ngày`, `30 ngày`, `90 ngày`, `Tháng này`, custom `Từ ngày`/`Đến ngày`, Vietnamese validation for `from > to` and `> 367` days, `Asia/Ho_Chi_Minh` timezone).
  - Separated KPI cards: `Ordered GMV`, `Tiền thực thu (Captured Real Money)` explicitly showing `Chưa hỗ trợ` (`supported=false`) + server reason, `COD chưa thu (Outstanding COD)`, visually separated `Thanh toán mô phỏng (Demo Simulator)` dashed/amber card, plus `orderCount`, `averageOrderValue`, and `publishedProductCount`.
  - Role-specific views (`ADMIN`/`OPERATIONS` full view; `WAREHOUSE` order status + recent orders + inventory alerts; `CUSTOMER_SERVICE` order status + recent orders).
  - Independent loading skeletons, empty states, and retryable error states per section.
- `frontend/src/components/admin/dashboard/SalesTrendChart.tsx`: Dependency-free accessible SVG column chart comparing daily `orderedGmv` vs `simulatedPaid` with keyboard-focusable bars (`tabIndex={0}`) and live tooltip.
- `frontend/src/components/admin/dashboard/OrderStatusChart.tsx`: Accessible horizontal proportional distribution bars for `CONFIRMED`, `PENDING_PAYMENT`, `EXPIRED`.
- `frontend/src/components/admin/dashboard/DashboardTables.tsx`: `TopProductsTable`, `RecentOrdersTable` (strictly non-PII, distinguishing `COD` vs `SIMULATOR`), and `InventoryAlertsTable` (`ATP <= 3` badges).
- `frontend/src/app/admin/page.tsx`: Replaced placeholder with `<DashboardClient session={session} />` inside existing `AdminShell`.

## 2. Build & Lint Verification

- `npm run lint`: PASS (0 errors, 0 warnings).
- `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`): PASS (32/32 routes).
