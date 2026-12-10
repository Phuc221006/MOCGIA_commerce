# MG-021 Final Acceptance Report

- **PR**: https://github.com/Phuc221006/MOCGIA_commerce/pull/18
- **Branch**: `feature/mg-021-order-management`
- **Tested HEAD SHA (Backend & Frontend)**: `1ffa26f427bee5a16a8ab33c00d3c79bf22b96c1`
- **P0 Open**: `0`
- **P1 Open**: `0`
- **Final Acceptance**: **PASS**

## Verification Checklist (1–10)

1. **Tạo đơn COD từ Storefront**: PASS — Tạo 2 đơn COD thật (`MG-02FF9E3A2BFF479EB718` và `MG-A11E6BDFBF28463392C5`) qua Storefront checkout API (`POST /api/v1/orders`).
2. **Admin xem danh sách và chi tiết đơn**: PASS — `/admin/orders` tải danh sách thật, tìm kiếm/lọc và mở modal chi tiết đơn hàng + thông tin giao hàng snapshot.
3. **Chuẩn bị hàng → Đang giao → Đã giao**: PASS — Chuyển trạng thái tuần tự `UNFULFILLED` → `PREPARING` → `SHIPPING` → `DELIVERED`, nút `Hủy đơn` tự ẩn sau `SHIPPING`.
4. **DELIVERED không tự động chuyển PAID**: PASS — Sau `DELIVERED`, trạng thái thanh toán vẫn là `Chưa thanh toán` (`UNPAID`), chỉ khi bấm `Đối soát COD` mới xuất hiện form đối soát.
5. **Đối soát COD & Dashboard tiền thực thu**: PASS — Đối soát COD chuyển `payment_status=PAID`, ghi nhận `COD_RECONCILED` trong lịch sử sự kiện; Dashboard `Tiền thực thu (Captured Real Money)` tăng đúng `+16.550.000 ₫` theo tổng tiền đơn đã đối soát.
6. **Hủy đơn COD chưa giao & hoàn kho đúng một lần**: PASS — Hủy đơn `MG-A11E6BDFBF28463392C5` qua `ConfirmDialog` trên `/admin/orders` chuyển `CANCELLED`. Kết hợp xác nhận backend (`a8aa99e` / `MG-021_BACKEND.md`): hủy đơn khóa hàng và hoàn kho `on_hand` đúng 1 lần (`CONSUMED -> RELEASED`).
7. **Quyền, PII, audit log & idempotency**: PASS — `WAREHOUSE` xem được danh sách & chi tiết đơn nhưng không thấy các nút thao tác (`PREPARING`/`SHIPPING`/`DELIVERED`/`Hủy đơn`/`Đối soát COD`). `/admin/audit` ghi nhận `ORDER_PII_ACCESSED`, `COD_RECONCILED`, `ORDER_CANCELLED`. Backend test (`a8aa99e`) xác nhận `ORDER_PII_ACCESSED` không lưu email/phone và COD idempotency từ chối tái sử dụng key khác payload/actor.
8. **Trạng thái đơn phía khách hàng**: PASS — Tra cứu khách vãng lai (`/orders/lookup` → `/orders/[orderNumber]`) hiển thị đúng `Giao hàng thành công` + `Đã thanh toán` cho đơn đã giao & đối soát, và `Đã hủy` cho đơn đã hủy.
9. **Frontend lint/build & critical-path regression**: PASS — `npm run lint` (0 errors) và `npm run build` PASS; `/`, `/catalog`, `/admin`, `/admin/inventory`, `/admin/orders`, `/admin/audit` hoạt động bình thường.
10. **Flyway schema-only trên database QA mới**: PASS — Chạy `commerce-0.0.1-SNAPSHOT.jar` (`--spring.main.web-application-type=none`) với `SPRING_FLYWAY_LOCATIONS=classpath:db/migration/schema`, `SPRING_FLYWAY_OUT_OF_ORDER=false`, `SPRING_FLYWAY_VALIDATE_ON_MIGRATE=true` trên DB QA mới `mg021_schema_qa_20261210` (không dùng demo migration): áp dụng thành công 8 schema migrations (`V1, V2, V4, V5, V7, V8, V9, V10`) lên `v10`.

## Pending PO Decisions

- Chưa có phê duyệt PO mới được ghi nhận trong phiên này; các quyết định mở về chính sách hủy đơn sau giao/hoàn tiền tự động và ma trận quyền đối soát COD tiếp tục giữ nguyên theo `coordination/reports/MG-021_BACKEND.md`.
