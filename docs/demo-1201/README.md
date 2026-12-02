# HỒ SƠ BÀN GIAO MỐC DEMO 01/12/2026 — MỘC GIA COMMERCE

Thư mục này tổng hợp toàn bộ sản phẩm bàn giao cho mốc báo cáo giảng viên ngày **01/12/2026** (GitHub Issues `#2`, `#3`, `#4`), bao gồm: phân tích Use Case, đánh giá UI/UX, hoàn thiện giao diện Storefront (Cart, Checkout, Payment Simulator, Orders), kiểm thử độc lập (Playwright E2E + API Security + Axe) và bộ tài liệu trình bày tiếng Việt.

> **Lưu ý quản trị:** `docs/SRS/MocGia_SRS_v1.0.docx` hiện ở trạng thái **Pending Approval**. Toàn bộ tài liệu và kiểm thử chỉ sử dụng dữ liệu nội bộ và Payment Simulator, không sử dụng giao dịch hay dữ liệu khách hàng thật.

---

## 1. Danh mục tài liệu bàn giao

| Giai đoạn | Tài liệu / Thư mục | Nội dung chính |
|---|---|---|
| **Phase 1 — Use Case** | [USE_CASE_SPECIFICATIONS.md](./use-cases/USE_CASE_SPECIFICATIONS.md) | Đặc tả 16 Use Case tiếng Việt (`UC-CAR-01..05`, `UC-CHK-01..04`, `UC-PAY-01..04`, `UC-ORD-01..03`) kèm phân biệt phạm vi đã triển khai vs dự kiến SRS. |
| **Phase 1 — Sơ đồ UML** | [01-system-overview.puml](./use-cases/01-system-overview.puml) · [SVG](./use-cases/01-system-overview.svg) · [PNG](./use-cases/01-system-overview.png) | Sơ đồ Use Case Tổng quan Hệ thống. |
| | [02-shopping-cart.puml](./use-cases/02-shopping-cart.puml) · [SVG](./use-cases/02-shopping-cart.svg) · [PNG](./use-cases/02-shopping-cart.png) | Sơ đồ Use Case Chức năng Giỏ hàng. |
| | [03-checkout-payment.puml](./use-cases/03-checkout-payment.puml) · [SVG](./use-cases/03-checkout-payment.svg) · [PNG](./use-cases/03-checkout-payment.png) | Sơ đồ Use Case Checkout & Thanh toán. |
| | [04-order-management.puml](./use-cases/04-order-management.puml) · [SVG](./use-cases/04-order-management.svg) · [PNG](./use-cases/04-order-management.png) | Sơ đồ Use Case Quản lý Đơn hàng. |
| **Phase 2 — UI/UX Review** | [UI_UX_DESIGN_REVIEW.md](./ux-review/UI_UX_DESIGN_REVIEW.md) | Đánh giá UI/UX 8 màn hình trọng yếu (Cart, Checkout, Shipping, Payment Selection/Processing/Result, Order Confirmation, Order History), WCAG 2.2 AA và microcopy tiếng Việt. |
| **Phase 3 & 4 — QA** | [CHECKOUT_PAYMENT_TEST_PLAN.md](./qa/CHECKOUT_PAYMENT_TEST_PLAN.md) | Audit hợp đồng API/ERD, ma trận 17 Test Case (`TC-01..TC-17`), checklist bảo mật và accessibility. |
| **Phase 4 — Báo cáo QA** | [BROWSER_QA_REPORT.md](./qa/BROWSER_QA_REPORT.md) | Kết quả chạy Playwright + Axe, bằng chứng lỗi/đạt, Defect Backlog (`DEF-BE-01..05`, `DEF-ENV-01`, `DEF-FE-01..02`, `DEF-A11Y-01`, `DEF-UX-01`) và phán quyết độc lập (**Conditional Pass**). |
| **Phase 4 — Screenshots** | [screenshots/](./screenshots/) | 15 ảnh chụp thực tế Desktop & Mobile (`phase3-*.png`, `phase4-*.png`) xuyên suốt Catalog, PDP, Cart, Checkout, Simulator, Failed/Retry, Paid, COD, Order History và Guest Lookup. |
| **Phase 5 — Trình bày** | [PRESENTATION_PACKAGE.md](./PRESENTATION_PACKAGE.md) | Bộ tài liệu báo cáo tiếng Việt đầy đủ 11 phần (Tổng quan, Kiến trúc, Use Case, Luồng Cart/Payment, Hướng dẫn demo, Kịch bản 5–10 phút, Screenshots, Test Evidence, Q&A giảng viên, Giới hạn hệ thống). |

---

## 2. Phạm vi Frontend đã hoàn thiện & Xác minh (`DEMO-1201-FE-OWN`)

- Đồng bộ loopback host (`localhost` <-> `127.0.0.1`) trong `frontend/src/lib/account-api.ts` và `frontend/src/lib/catalog-api.ts` để xử lý lỗi cookie `SameSite=Lax`.
- Hoàn thiện giỏ hàng (`CartPage.tsx`, `cart.css`) & bộ chọn SKU (`VariantSelector.tsx`): hiển thị giá cũ -> giá mới, khóa checkout khi giỏ không hợp lệ hoặc có hàng MTO, cải thiện touch target mobile và feedback accessibility.
- Hoàn thiện luồng Checkout (`CheckoutPage.tsx`, `checkout.css`), Chi tiết đơn & Payment Simulator UI (`OrderDetail.tsx`), Lịch sử đơn (`OrderHistory.tsx`) và bổ sung trang Tra cứu đơn Khách vãng lai (`/orders/lookup`, `GuestLookup.tsx`), cùng sửa lỗi Axe `label-content-name-mismatch` ở `Header.tsx`.
- **Kiểm tra Frontend & E2E sau chỉnh sửa cuối (`task-564`, `task-570`, `task-574`):** `npm.cmd run lint` (0 lỗi, 0 cảnh báo), `npm.cmd run build` (20 routes, pass exit 0), Axe Core đạt **`0` vi phạm trên 7 màn hình**, `TC-12-15` PASS và `TC-13` 5-luồng tranh chấp kho đạt `[201, 201, 409, 409, 409]`.
