# Ma Trận Truy Vết Yêu Cầu — Mộc Gia Commerce (`revision-02`)

**Tổng số Use Case:** 44 (Hiện hành: 31, Dự kiến: 13)  
**Nguồn đối chiếu:** `MocGia_SRS_v1.0.docx` *(Pending Approval)*, nhánh `docs/full-system-analysis`.

| Mã UC | Sơ đồ | Tên Use Case | Actor | SRS | UI Route | API | Bảng CSDL | Trạng thái | Kiểm thử |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `UC-01.1` | `UC-01` | Xem trang chủ và bộ sưu tập nổi bật | Người mua hàng | FE-01 | `/` | `GET /api/v1/products?limit=8` | `product, sku, sku_price` | IMPLEMENTED | MG-CATALOG-30_FINAL.md (8/8 links PASS) |
| `UC-01.2` | `UC-01` | Tìm kiếm nhanh sản phẩm | Người mua hàng | FR-SRH-01, FE-01 | `/catalog?q=...` | `GET /api/v1/products?q=...` | `product, sku` | IMPLEMENTED | CatalogIntegrationTest |
| `UC-02.1` | `UC-02` | Đăng ký tài khoản | Khách vãng lai | FR-IDN-01 | `/register` | `POST /api/v1/auth/register` | `app_user, role, user_role, email_verification_token` | PARTIALLY IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-02.2` | `UC-02` | Xác minh email tài khoản | Khách vãng lai | FR-IDN-02 | `/verify-email` | `POST /api/v1/auth/verify-email` | `app_user, email_verification_token` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-02.3` | `UC-02` | Đăng nhập hệ thống | Khách vãng lai | FR-IDN-03, FR-CAR-09 | `/login` | `POST /api/v1/auth/login; POST /api/v1/cart/merge` | `app_user, refresh_token, cart, cart_item, security_audit_event` | IMPLEMENTED | AuthFlowIntegrationTest; CartIntegrationTest |
| `UC-02.4` | `UC-02` | Yêu cầu khôi phục mật khẩu | Khách vãng lai | FR-IDN-04 | `/forgot-password` | `POST /api/v1/auth/forgot-password` | `password_reset_token, security_audit_event` | PARTIALLY IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-02.5` | `UC-02` | Đặt lại mật khẩu | Khách vãng lai | FR-IDN-04 | `/reset-password` | `POST /api/v1/auth/reset-password` | `app_user, password_reset_token, refresh_token` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-02.6` | `UC-02` | Đăng xuất tài khoản | Khách hàng | FR-IDN-03 | `Header / /account` | `POST /api/v1/auth/logout` | `refresh_token, security_audit_event` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-03.1` | `UC-03` | Xem và cập nhật hồ sơ cá nhân | Khách hàng | FR-IDN-05, FE-09 | `/account/profile` | `GET /api/v1/account/profile; PATCH /api/v1/account/profile` | `app_user` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-03.2` | `UC-03` | Xem danh sách địa chỉ giao hàng | Khách hàng | FR-IDN-05, FE-09 | `/account/addresses` | `GET /api/v1/account/addresses` | `address` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-03.3` | `UC-03` | Thêm địa chỉ giao hàng | Khách hàng | FR-IDN-05 | `/account/addresses` | `POST /api/v1/account/addresses` | `address` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-03.4` | `UC-03` | Cập nhật địa chỉ giao hàng | Khách hàng | FR-IDN-05 | `/account/addresses` | `PATCH /api/v1/account/addresses/{id}` | `address` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-03.5` | `UC-03` | Xóa địa chỉ giao hàng | Khách hàng | FR-IDN-05 | `/account/addresses` | `DELETE /api/v1/account/addresses/{id}` | `address` | IMPLEMENTED | AuthFlowIntegrationTest |
| `UC-04.1` | `UC-04` | Xem danh sách sản phẩm | Người mua hàng | FR-CAT-02, FE-02 | `/catalog` | `GET /api/v1/products` | `product, sku, category, sku_price` | IMPLEMENTED | CatalogIntegrationTest (12/12 PASS) |
| `UC-04.2` | `UC-04` | Tìm kiếm sản phẩm | Người mua hàng | FR-SRH-01..03 | `/catalog` | `GET /api/v1/products?q=...` | `product, sku` | PARTIALLY IMPLEMENTED | CatalogIntegrationTest |
| `UC-04.3` | `UC-04` | Lọc và sắp xếp sản phẩm | Người mua hàng | FR-SRH-04..07 | `/catalog` | `GET /api/v1/products?category=...&room=...&sort=...` | `product, sku, category, inventory_balance` | IMPLEMENTED | CatalogIntegrationTest |
| `UC-04.4` | `UC-04` | Xem chi tiết sản phẩm | Người mua hàng | FR-PDP-01..03, 05..07 | `/products/[slug]` | `GET /api/v1/products/{slug}` | `product, sku, product_media, sku_price, inventory_balance` | PARTIALLY IMPLEMENTED | MG-CATALOG-30_FINAL.md |
| `UC-04.5` | `UC-04` | Chọn phiên bản sản phẩm | Người mua hàng | FR-PDP-02..03 | `/products/[slug]` | `GET /api/v1/products/{slug}?sku=...` | `sku, sku_option_value, inventory_balance, sku_price` | IMPLEMENTED | CatalogIntegrationTest |
| `UC-05.1` | `UC-05` | Xem giỏ hàng | Người mua hàng | FR-CAR-01, FE-04 | `/cart` | `GET /api/v1/cart` | `cart, cart_item, sku, sku_price, inventory_balance` | IMPLEMENTED | CartIntegrationTest (12/12 PASS) |
| `UC-05.2` | `UC-05` | Thêm sản phẩm vào giỏ hàng | Người mua hàng | FR-CAR-02, BR-CAR-01 | `/products/[slug]` | `POST /api/v1/cart/items` | `cart, cart_item, inventory_balance` | IMPLEMENTED | CartIntegrationTest |
| `UC-05.3` | `UC-05` | Cập nhật số lượng sản phẩm trong giỏ | Người mua hàng | FR-CAR-03 | `/cart` | `PATCH /api/v1/cart/items/{id}` | `cart_item, inventory_balance` | IMPLEMENTED | CartIntegrationTest |
| `UC-05.4` | `UC-05` | Xóa sản phẩm khỏi giỏ hàng | Người mua hàng | FR-CAR-04 | `/cart` | `DELETE /api/v1/cart/items/{id}` | `cart_item` | IMPLEMENTED | CartIntegrationTest |
| `UC-05.5` | `UC-05` | Làm trống giỏ hàng | Người mua hàng | FR-CAR-04 | `/cart` | `DELETE /api/v1/cart` | `cart_item` | IMPLEMENTED | CartIntegrationTest |
| `UC-06.1` | `UC-06` | Xem báo giá đơn hàng | Người mua hàng | FR-CHK-01..02, FE-05 | `/checkout` | `POST /api/v1/checkout/quote` | `cart, cart_item, address, inventory_balance, sku_price` | IMPLEMENTED — DEMO ONLY | CheckoutIntegrationTest |
| `UC-06.2` | `UC-06` | Đặt hàng | Người mua hàng | FR-CHK-05, 07..10, DEC-039 | `/checkout` | `POST /api/v1/orders` | `commerce_order, order_item, inventory_reservation, inventory_balance, order_event, cart_item` | IMPLEMENTED — DEMO ONLY | CheckoutConcurrencyTest; CheckoutIntegrationTest |
| `UC-07.1` | `UC-07` | Thanh toán khi nhận hàng | Người mua hàng | FR-PAY-01, FE-06 | `/checkout; /orders/[orderNumber]` | `POST /api/v1/orders (paymentMethod=COD)` | `commerce_order, order_item, inventory_reservation, inventory_balance, order_event` | IMPLEMENTED — DEMO ONLY | CheckoutIntegrationTest |
| `UC-07.2` | `UC-07` | Thanh toán trực tuyến mô phỏng | Người mua hàng | FR-PAY-02..06, FE-06 | `/orders/[orderNumber]` | `POST /api/v1/demo/payments/{attemptId}/events` | `payment_attempt, payment_event, commerce_order, inventory_reservation, inventory_balance, order_event` | IMPLEMENTED — DEMO ONLY | CheckoutIntegrationTest |
| `UC-07.3` | `UC-07` | Thanh toán lại đơn hàng | Người mua hàng | FR-PAY-05 | `/orders/[orderNumber]` | `POST /api/v1/orders/{number}/payments` | `payment_attempt, commerce_order, inventory_reservation, inventory_balance, order_event` | IMPLEMENTED — DEMO ONLY | CheckoutIntegrationTest |
| `UC-08.1` | `UC-08` | Tra cứu đơn hàng | Khách vãng lai | FR-ORD-01, FE-07 | `/orders/lookup` | `GET /api/v1/orders/{orderNumber}` | `commerce_order` | IMPLEMENTED | CheckoutIntegrationTest |
| `UC-08.2` | `UC-08` | Xem lịch sử đơn hàng | Khách hàng | FR-ORD-01, FE-07 | `/orders; /account/orders` | `GET /api/v1/orders` | `commerce_order` | IMPLEMENTED | CheckoutIntegrationTest |
| `UC-08.3` | `UC-08` | Xem chi tiết đơn hàng | Người mua hàng | FR-ORD-01, FE-07 | `/orders/[orderNumber]` | `GET /api/v1/orders/{orderNumber}` | `commerce_order, order_item, order_event, payment_attempt` | PARTIALLY IMPLEMENTED | CheckoutIntegrationTest |
| `UC-09.1` | `UC-09` | Quản lý tài khoản và phân quyền nội bộ | Quản trị viên | FR-IDN-07, 11, AD-01 | `PLANNED (/admin/users)` | `PLANNED (/api/v1/admin/users/**)` | `app_user, role (V1 seed)` | PLANNED | PLANNED |
| `UC-09.2` | `UC-09` | Cấu hình tham số hệ thống | Quản trị viên | AD-09..10, FR-OPS-13 | `PLANNED (/admin/settings)` | `PLANNED (/api/v1/admin/settings)` | `PLANNED` | PLANNED | PLANNED |
| `UC-09.3` | `UC-09` | Xem báo cáo và nhật ký kiểm toán | Quản trị viên | FR-OPS-14, AD-10 | `PLANNED (/admin/reports)` | `PLANNED (/api/v1/admin/reports, /audit-logs)` | `security_audit_event + PLANNED` | PLANNED | PLANNED |
| `UC-09.4` | `UC-09` | Quản lý danh mục và sản phẩm | Nhân viên vận hành | FR-CAT-01..12, AD-02 | `PLANNED (/admin/catalog)` | `PLANNED (/api/v1/admin/products/**)` | `product, sku, category` | PLANNED | PLANNED |
| `UC-09.5` | `UC-09` | Quản lý bảng giá sản phẩm | Nhân viên vận hành | FR-CAT-08, AD-03 | `PLANNED (/admin/pricing)` | `PLANNED (/api/v1/admin/pricing/**)` | `sku_price` | PLANNED | PLANNED |
| `UC-09.6` | `UC-09` | Quản lý nội dung và khuyến mãi | Nhân viên vận hành | FR-OPS-01..09, FR-CAR-05 | `PLANNED (/admin/promotions)` | `PLANNED (/api/v1/admin/cms, /promotions)` | `PLANNED` | PLANNED | PLANNED |
| `UC-10.1` | `UC-10` | Quản lý tồn kho và điều chuyển kho | Nhân viên kho | FR-FUL-01..05 | `PLANNED (/admin/inventory)` | `PLANNED (/api/v1/admin/inventory/**)` | `warehouse, inventory_balance + ledger (PLANNED)` | PLANNED | PLANNED |
| `UC-10.2` | `UC-10` | Đóng gói và bàn giao vận chuyển | Nhân viên kho, Đơn vị vận chuyển | FR-FUL-06..09 | `PLANNED (/admin/fulfillment)` | `PLANNED (/api/v1/admin/fulfillment/**)` | `PLANNED` | PLANNED | PLANNED |
| `UC-10.3` | `UC-10` | Điều phối giao hàng và lắp đặt | Nhân viên kho | FR-FUL-10..12 | `PLANNED (/admin/installations)` | `PLANNED (/api/v1/admin/installations/**)` | `PLANNED` | PLANNED | PLANNED |
| `UC-10.4` | `UC-10` | Hỗ trợ xử lý đơn hàng và ngoại lệ | Nhân viên CSKH | FR-ORD-02..08 | `PLANNED (/admin/orders)` | `PLANNED (/api/v1/admin/orders/**)` | `commerce_order, order_event` | PLANNED | PLANNED |
| `UC-10.5` | `UC-10` | Yêu cầu hủy đơn, đổi trả và bảo hành | Khách hàng | FR-ORD-05, FR-AFT-01..06, FE-08 | `PLANNED (/orders/[number]/return)` | `PLANNED (/api/v1/orders/{number}/returns)` | `PLANNED` | PLANNED | PLANNED |
| `UC-10.6` | `UC-10` | Thẩm định đổi trả và hoàn tiền | Nhân viên CSKH, Quản trị viên, Cổng thanh toán trực tuyến | FR-AFT-07..12, FR-PAY-08..09 | `PLANNED (/admin/returns)` | `PLANNED (/api/v1/admin/refunds/**)` | `PLANNED` | PLANNED | PLANNED |
| `UC-10.7` | `UC-10` | Đánh giá sản phẩm | Khách hàng, Nhân viên vận hành | FR-REV-01..07 | `PLANNED (/products/[slug]#reviews)` | `PLANNED (/api/v1/reviews/**)` | `PLANNED` | PLANNED | PLANNED |
