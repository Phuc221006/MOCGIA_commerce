# Báo Cáo Khảo Sát Hiện Trạng Hệ Thống & Phân Tích Actor — Mộc Gia Commerce

**Mã công việc:** `MG-DOCS-001` (Phase 1 & Phase 2)  
**Baseline mã nguồn:** Nhánh `feature/catalog-30-products`, commit `eea45fa08cfef0e4c6f7f19aa502d3724ca69d07` (PR #7)  
**Tài liệu nguồn đối chiếu:**
- `docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx` (bản trích `docs/discovery/SRS_EXTRACT.txt`) — **Trạng thái: Chờ phê duyệt (`Pending Approval`), chưa có sign-off chính thức.**
- `coordination/PROJECT_STATE.md`, `coordination/BACKLOG.md`, `docs/coordination/DECISIONS.md`
- `docs/api/*.md`, `backend/src/main/resources/db/migration/{schema,demo}/V1..V6*.sql`
- `backend/src/main/java/com/mocgia/commerce/**`, `backend/src/test/java/com/mocgia/commerce/**`
- `frontend/src/app/**`, `coordination/reports/*.md`, `docs/demo-1201/qa/BROWSER_QA_REPORT.md`

> [!IMPORTANT]
> **Nguyên tắc trung thực & phạm vi phê duyệt (Governance Notice):**
> 1. **SRS v1.0** đang ở trạng thái **Chờ phê duyệt**. Tài liệu này tuyệt đối không tự ý phê duyệt SRS.
> 2. **Guest Checkout (`DEC-039` / `Q-02`)** đã được Product Owner phê duyệt (`2026-11-17`).
> 3. **Giả định tạm thời cho Demo 01/12 (`DEMO-1201`):** `fulfillment_type = 'stock'`, đơn vị VND số nguyên, phí giao hàng cố định `50.000 VND` (`"Phí giao hàng demo"`), hiệu lực báo giá `5 phút`, giữ tồn `15 phút`, thanh toán `COD` và cổng mô phỏng `SIMULATOR` (chỉ bật ở Spring profile `qa`/`demo`). Các giả định này phục vụ demo học thuật, không phải cấu hình production.

---

## 1. Phase 1 — Đối Chiếu Hiện Trạng Chức Năng Toàn Hệ Thống

### 1.1 Quy ước phân loại trạng thái (5 mức)
| Nhãn trạng thái | Ý nghĩa |
| --- | --- |
| `IMPLEMENTED` | Đã triển khai đầy đủ theo phạm vi slice hiện hành (Frontend + Backend + DB + Integration Test). |
| `IMPLEMENTED — DEMO ONLY` | Đã triển khai chạy thật cho mục đích Demo 01/12 nhưng dùng cơ chế/dữ liệu giả lập hoặc cấu hình tạm thời (profile `qa`/`demo`, phí demo, không dùng cho production). |
| `PARTIALLY IMPLEMENTED` | Đã có một phần nền tảng hoặc mới đáp ứng một phần yêu cầu SRS, còn thiếu thành phần hoặc tích hợp ngoài. |
| `PLANNED` | Nằm trong SRS v1.0 nhưng chưa triển khai mã nguồn (chưa có UI route, Controller, Service hoặc bảng nghiệp vụ riêng). |
| `NOT VERIFIED` | Đã có mã nguồn/bằng chứng một phần nhưng chưa được kiểm thử xác nhận đầy đủ trên runtime hiện tại hoặc có ghi nhận cần review lại. |

### 1.2 Bảng kiểm kê đối chiếu theo phân hệ

| STT | Phân hệ / Nhóm chức năng | Tham chiếu SRS | Thực tế mã nguồn & DB (`eea45fa`) | Trạng thái | Ghi chú kiểm chứng |
| --- | --- | --- | --- | --- | --- |
| 1 | **Trang chủ & Điều hướng** (`/`, Header, Footer, tìm kiếm nhanh) | `FE-01`, `FR-SRH-01` | `frontend/src/app/page.tsx`, `Header.tsx`, `Collection.tsx` (8 sản phẩm nổi bật lấy từ Catalog API), `EditorialMotion.tsx` | `IMPLEMENTED` | `MG-CATALOG-30_FINAL.md`: trang chủ hiển thị 8 link sản phẩm nổi bật, tìm kiếm dẫn tới `/catalog?q=...` |
| 2 | **Đăng ký, Xác thực Email, Đăng nhập, Refresh/Logout, Quên/Đặt lại mật khẩu** | `FR-IDN-01..04`, `FR-IDN-12` | `AuthController` (`/api/v1/auth/*`), `AuthService`, `AuthSecurity`, `AuthRateLimit`, `V1__auth_foundation.sql` (`app_user`, `refresh_token`, `password_reset_token`, `email_verification_token`, `security_audit_event`), `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` | `PARTIALLY IMPLEMENTED` | Email/token chạy thật trong DB; tuy nhiên môi trường local chưa tích hợp SMTP/SMS thật (dùng dev token exposure có kiểm soát khi bật config `DEC-038`); chưa có SĐT OTP, chưa có `logout-all`/quản lý thiết bị (`FR-IDN-06`), chưa có bảng consent riêng (`FR-IDN-08..09`), chưa có DSAR (`FR-IDN-10`). |
| 3 | **Quản lý Hồ sơ & Sổ địa chỉ khách hàng** | `FR-IDN-05`, `FE-09` | `AccountController` (`/api/v1/account/profile`, `/me`, `/addresses`), bảng `address`, routes `/account`, `/account/profile`, `/account/addresses` | `IMPLEMENTED` | `AuthFlowIntegrationTest` & `AuthControllerWebTest` PASS. Lưu ý: `AuthSecurity` miễn kiểm tra CSRF cho `/api/v1/account/**` (dùng Bearer JWT). |
| 4 | **Danh mục, Tìm kiếm & Bộ lọc (PLP)** | `FR-CAT-02`, `FR-SRH-01..07`, `FE-02` | `CatalogController` (`GET /api/v1/products`), `CatalogService`, `CatalogQuery`, `CatalogRepository`, `V2__catalog_foundation.sql`, `V3` + `V6__catalog_30_products.sql`, `/catalog` (`Filters.tsx`, `QueryForm.tsx`) | `PARTIALLY IMPLEMENTED` | Tìm kiếm tiếng Việt, lọc đa chiều cùng SKU (`category` đệ quy, `room`, `style`, `material`, `color`, giá, kích thước, availability), facet count và phân trang hoạt động tốt trên 30 sản phẩm (`CatalogIntegrationTest` 12/12 PASS). Thiếu: Autocomplete (`FR-SRH-02`), từ đồng nghĩa/lỗi chính tả (`FR-SRH-03`), Wishlist (`FR-SRH-10`), rating thật (`FR-REV-*`). |
| 5 | **Chi tiết sản phẩm & Giải mã SKU (PDP)** | `FR-PDP-01..03, 05..07, 10`, `FE-03` | `GET /api/v1/products/{slug}?sku=...`, `PricingService`, `InventoryService`, `/products/[slug]` (`Gallery.tsx`, `VariantSelector.tsx`) | `PARTIALLY IMPLEMENTED` | Giải mã đúng 1 SKU không fallback sang SKU khác (`SKU_UNAVAILABLE`), hiển thị tồn định tính (`AVAILABLE`/`LOW_STOCK`/v.v.), không lộ số tồn thật, 30/30 ảnh WebP 4:5 hiển thị (`MG-CATALOG-30_FINAL.md`). Thiếu: ước tính phí giao/lắp theo địa chỉ (`FR-PDP-04`), đánh giá sản phẩm (`FR-PDP-08`), JSON-LD (`FR-PDP-09`). |
| 6 | **Giỏ hàng không giữ tồn (Guest & Customer, Merge)** | `FR-CAR-01..04, 09`, `BR-CAR-01`, `FE-04` | `CartController` (`/api/v1/cart/**`), `CartService`, `CartRepository`, `CartMaintenance`, `V4__cart_foundation.sql` (`cart`, `cart_item`), `/cart` (`CartPage.tsx`) | `IMPLEMENTED` | `CartIntegrationTest` 12/12 PASS. Cookie `MG_CART` HttpOnly, repricing từ server, merge idempotent khi đăng nhập. Thiếu voucher (`FR-CAR-05`), ước tính phí giao (`FR-CAR-06`), chuyển sang wishlist (`FR-CAR-08`). |
| 7 | **Checkout, Báo giá, Giữ tồn 15 phút & Tạo đơn** | `FR-CHK-01..02, 05, 07..10`, `FE-05` | `CheckoutController` (`POST /api/v1/checkout/quote`), `OrderController` (`POST /api/v1/orders`), `CheckoutService`, `CheckoutTokens`, `InventoryService`, `V5__demo_checkout_orders_payments.sql`, `/checkout` (`CheckoutPage.tsx`) | `IMPLEMENTED — DEMO ONLY` | Chạy đầy đủ luồng thật với `Idempotency-Key`, chữ ký quote HMAC, giữ tồn `inventory_reservation` chống race condition (`CheckoutConcurrencyTest`, `CheckoutIntegrationTest`). Dùng phí giao demo `50.000 VND`, chỉ hỗ trợ `fulfillment_type = 'stock'`, chưa có tầng/thang máy/chọn khung giờ (`FR-CHK-03..04`), VAT (`FR-CHK-06`), báo giá thủ công (`FR-CHK-12`). |
| 8 | **Thanh toán COD & Cổng mô phỏng (`SIMULATOR`)** | `FR-PAY-01..06`, `FE-06` | `PaymentController` (`POST /api/v1/orders/{number}/payments`), `DemoPaymentController` (`POST /api/v1/demo/payments/{attemptId}/events` — `@Profile({"qa","demo"})`), `PaymentService`, bảng `payment_attempt`, `payment_event` | `IMPLEMENTED — DEMO ONLY` | Xử lý idempotent, xác thực `simulationToken` HMAC, replay 100 sự kiện không cộng dồn trừ kho. Chưa tích hợp PSP thật, chưa có đối soát (`FR-PAY-07`), hoàn tiền (`FR-PAY-08..09`), giới hạn COD (`FR-PAY-11`). Ghi nhận 2 lỗi P1 hậu demo (`DEF-BE-03`, `DEF-BE-04` trong `BROWSER_QA_REPORT.md`). |
| 9 | **Lịch sử đơn hàng, Chi tiết 6 chiều & Tra cứu Guest** | `FR-ORD-01`, `FE-07` | `OrderController` (`GET /api/v1/orders`, `GET /api/v1/orders/{number}`), `OrderService`, `OrderMaintenance`, `/orders`, `/orders/lookup`, `/orders/[orderNumber]` (`OrderHistory`, `GuestLookup`, `OrderDetail`) | `PARTIALLY IMPLEMENTED` | Hiển thị 6 trạng thái độc lập (`order`, `payment`, `fulfillment`, `installation`, `return`, `refund`) và timeline `order_event`. Các chiều `fulfillment`, `installation`, `return`, `refund` hiện cố định giá trị mặc định (`UNFULFILLED`, `NOT_REQUIRED`, `NONE`, `NONE`). Chưa có tự hủy đơn (`FR-ORD-05`), tải hóa đơn (`FR-ORD-09`). |
| 10 | **Kiểm định trực quan 30 ảnh sản phẩm sau merge** | `MG-CATALOG-30` | `V6__catalog_30_products.sql`, `public/images/products/*.webp`, `MEDIA_MANIFEST.md` | `NOT VERIFIED` | `MG-CATALOG-30_FINAL.md` xác nhận 30 PDP tải ảnh `naturalWidth > 0`, `CatalogIntegrationTest` 12/12 PASS, nhưng ghi chú bước review trực quan độc lập cuối cùng của Antigravity là phần còn lại. |
| 11 | **Cổng Quản trị (Admin Portal), RBAC & MFA nội bộ** | `FR-IDN-07, 11`, `FR-CAT-01..12`, `FR-OPS-03..04, 10..14`, `AD-01..10`, `UC-09..10` | Bảng `role` có sẵn `ADMIN`, `STAFF`; chưa có Admin UI (`/admin/**`) hay Admin API (`/v1/admin/**`) | `PLANNED` | Dự kiến theo SRS v1.0. |
| 12 | **Kho vận, Điều phối giao lắp & Vận chuyển** | `FR-FUL-01..12`, `FR-ORD-02..04, 06..08, 10..12`, `UC-06` | Bảng `warehouse`, `inventory_balance`, `inventory_reservation` đã có nền; chưa có `inventory_ledger`, chuyển kho, pick/pack, shipment, lịch lắp đặt | `PLANNED` | Dự kiến theo SRS v1.0. |
| 13 | **Hủy đơn, Đổi trả, Hoàn tiền, Bảo hành** | `FR-ORD-05`, `FR-AFT-01..12`, `FR-PAY-08..09`, `FE-08`, `UC-07..08` | Chưa có bảng/API/UI cho return/warranty/refund | `PLANNED` | Dự kiến theo SRS v1.0. |
| 14 | **Khuyến mãi, Voucher, Đánh giá (Reviews) & Thông báo** | `FR-OPS-01..02, 05..09`, `FR-REV-01..07`, `FR-CAR-05`, `UC-11` | Chưa có bảng/API/UI cho promotion/voucher/review/notification queue | `PLANNED` | Dự kiến theo SRS v1.0. |

---

## 2. Phase 2 — Phân Tích & Đặc Tả Actor

> [!NOTE]
> Trong các sơ đồ Use Case nghiệp vụ của hồ sơ này, **tuyệt đối không sử dụng** thành phần kỹ thuật nội bộ (`Database`, `Controller`, `Service`, `Repository`) làm Actor. Các hệ thống ngoài và tác nhân con người được phân định rõ trạng thái triển khai như sau:

### 2.1 Danh sách Actor Con người (Primary Actors)

| Mã Actor | Tên Actor | Vai trò & Mục tiêu nghiệp vụ | Trạng thái triển khai |
| --- | --- | --- | --- |
| `ACT-GUEST` | **Khách vãng lai** (Guest Customer) | Duyệt trang chủ, tìm kiếm/lọc sản phẩm, xem PDP & chọn SKU, quản lý giỏ hàng qua cookie `MG_CART`, thực hiện Guest Checkout (`DEC-039`), thanh toán COD/Simulator và tra cứu đơn hàng bằng mã đơn + `X-Guest-Order-Token`. Có thể đăng ký tài khoản hoặc đăng nhập để hợp nhất giỏ hàng. | `IMPLEMENTED` (Mua sắm/Cart/Checkout Demo/Tra cứu) |
| `ACT-CUST` | **Khách hàng đã đăng nhập** (Authenticated Customer) | Kế thừa toàn bộ năng lực mua sắm của Khách vãng lai; ngoài ra quản lý phiên đăng nhập JWT, hồ sơ cá nhân, sổ địa chỉ, hợp nhất giỏ hàng khi đăng nhập, xem lịch sử đơn hàng `/orders`, và (dự kiến) tự hủy đơn, gửi yêu cầu đổi trả/bảo hành, viết đánh giá sản phẩm, quản lý wishlist & consent. | `IMPLEMENTED` (Auth, Profile, Địa chỉ, Cart, Checkout Demo, Lịch sử đơn) / `PLANNED` (Hủy, Đổi trả, Review, Wishlist) |
| `ACT-ADMIN` | **Quản trị viên** (Administrator) | Quản lý người dùng nội bộ, phân quyền RBAC (`ADMIN`, `STAFF`), cấu hình hệ thống, feature flag, kiểm tra audit log bất biến, phê duyệt hoàn tiền/điều chỉnh kho ngưỡng lớn (maker-checker). | `PLANNED` (chỉ mới seed `role.code = 'ADMIN'` trong V1) |
| `ACT-OPS` | **Nhân viên vận hành / Merchandising** (Operations & Catalog Staff) | Quản lý danh mục sản phẩm (draft/publish/schedule/import), giá hiệu lực, nội dung CMS/SEO, chương trình khuyến mãi/voucher, duyệt đánh giá sản phẩm và theo dõi hàng đợi cảnh báo vận hành. | `PLANNED` (chỉ mới seed `role.code = 'STAFF'` trong V1) |
| `ACT-WH` | **Nhân viên kho & Điều phối giao lắp** (Warehouse & Fulfillment Staff) | Thực hiện nhập/xuất/chuyển/kiểm kê kho theo ledger, nhặt hàng (pick list & scan SKU), tạo vận đơn, điều phối lịch giao/lắp đặt cồng kềnh, kiểm tra hàng hoàn trả. | `PLANNED` |
| `ACT-CSKH` | **Nhân viên chăm sóc khách hàng** (Customer Support / CSKH) | Tra cứu đơn hàng (PII được che), ghi chú nội bộ/khách hàng, đặt hold/release đơn, hỗ trợ đặt đơn thay khách, xử lý yêu cầu hủy/đổi trả/bảo hành và chuyển hoàn tiền. | `PLANNED` |

### 2.2 Danh sách Actor Hệ thống ngoài & Tác nhân phụ (Secondary / External Actors)

| Mã Actor | Tên Actor | Vai trò tương tác với hệ thống | Trạng thái triển khai |
| --- | --- | --- | --- |
| `ACT-SIM` | **Hệ thống thanh toán mô phỏng** (`Demo Payment Simulator`) | Nhận phiên thanh toán mô phỏng và gửi sự kiện kết quả đã ký HMAC (`SUCCEEDED`, `FAILED`, `CANCELLED`) về endpoint `/api/v1/demo/payments/{attemptId}/events` trong Spring profile `qa`/`demo`. | `IMPLEMENTED — DEMO ONLY` |
| `ACT-SCH` | **Bộ lập lịch nền hệ thống** (`System Scheduler`) | Kích hoạt định kỳ các tác vụ bảo trì nội bộ đã triển khai (`CartMaintenance.cleanup()` dọn giỏ hàng hết hạn, `OrderMaintenance.expire()` giải phóng giữ tồn quá hạn 15 phút) và các job đối soát/cảnh báo dự kiến. | `IMPLEMENTED` (Cleanup & Expiry) / `PLANNED` (Reconciliation & SLA) |
| `ACT-EMAIL` | **Hệ thống Email / Thông báo** (`Email / SMS / Zalo Service`) | Gửi email xác minh tài khoản, đặt lại mật khẩu, xác nhận đơn hàng và thông báo giao lắp. Hiện tại mới dừng ở mức sinh token nội bộ trong DB (`DEC-038`); chưa tích hợp SMTP/nhà cung cấp thực tế. | `PLANNED` (Local dùng dev token exposure) |
| `ACT-PSP` | **Cổng thanh toán trực tuyến thật** (`Production PSP`) | Cổng thanh toán thẻ, ví điện tử, QR/chuyển khoản thật; gửi webhook đã ký và cung cấp báo cáo đối soát (settlement report). | `PLANNED` |
| `ACT-CARRIER` | **Đơn vị vận chuyển ngoài** (`3PL Carrier`) | Nhận yêu cầu tạo vận đơn/nhãn giao hàng và đẩy webhook cập nhật trạng thái giao nhận thực tế. | `PLANNED` |

### 2.3 Quan hệ kế thừa Actor
- **Khách hàng đã đăng nhập** kế thừa (**Generalization**) từ **Khách vãng lai**: mọi Use Case duyệt web, tìm kiếm, xem PDP, thao tác giỏ hàng, checkout đều áp dụng được cho cả hai, trong khi các Use Case tài khoản, hợp nhất giỏ hàng và xem danh sách lịch sử đơn hàng thuộc riêng Khách hàng đã đăng nhập.
- Các nhân viên chuyên trách (**Nhân viên vận hành**, **Nhân viên kho**, **Nhân viên CSKH**) và **Quản trị viên** thuộc nhóm **Nhân sự nội bộ** (cùng yêu cầu xác thực RBAC + MFA theo `FR-IDN-07`, `FR-IDN-11` — ở trạng thái `PLANNED`).
