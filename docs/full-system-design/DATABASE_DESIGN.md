# Thiết Kế Cơ Sở Dữ Liệu — Mộc Gia Commerce (`V1` – `V6`)

**Mã tài liệu:** `MG-DOCS-001` (Phase 7)  
**Hệ quản trị CSDL:** PostgreSQL 17.12 (Flyway migrations)  
**Baseline mã nguồn:** Nhánh `feature/catalog-30-products`, commit `eea45fa08cfef0e4c6f7f19aa502d3724ca69d07`

> [!IMPORTANT]
> Tài liệu này phản ánh **chính xác 100% lược đồ CSDL thực tế** trong các tệp migration `V1`–`V6` (`backend/src/main/resources/db/migration/`). Không đưa các bảng dự kiến chưa triển khai vào sơ đồ ERD hiện hành.

---

## 1. Tổng quan các Migration (`V1` – `V6`)

| Phiên bản | Vị trí | Mục đích | Bảng / Dữ liệu chính |
| --- | --- | --- | --- |
| `V1__auth_foundation.sql` | `schema/` | Định danh, xác thực, phân quyền cơ bản, sổ địa chỉ & audit bảo mật (`MG-014`) | `app_user`, `role` (`CUSTOMER`, `STAFF`, `ADMIN`), `user_role`, `refresh_token`, `password_reset_token`, `email_verification_token`, `address`, `security_audit_event` |
| `V2__catalog_foundation.sql` | `schema/` | Danh mục, sản phẩm, thuộc tính, SKU, media, giá hiệu lực & cân đối kho (`MG-013B`) | `category`, `product`, `product_attribute`, `product_attribute_value`, `product_attribute_assignment`, `sku`, `sku_option_value`, `product_media`, `sku_price`, `warehouse`, `inventory_balance` |
| `V3__catalog_demo_data.sql` | `demo/` (opt-in) | Dữ liệu mẫu ban đầu: 7 sản phẩm `PUBLISHED`, 1 `DRAFT` (`don-mo`), 12 SKU | Dữ liệu demo `category`, `product`, `sku`, `sku_price`, `inventory_balance` |
| `V4__cart_foundation.sql` | `schema/` | Giỏ hàng không giữ tồn cho Guest và Customer (`MG-015`) | `cart`, `cart_item` |
| `V5__demo_checkout_orders_payments.sql` | `schema/` | Đơn hàng, snapshot dòng hàng, thanh toán, giữ tồn 15 phút & timeline (`DEMO-1201`) | `commerce_order`, `order_item`, `payment_attempt`, `payment_event`, `inventory_reservation`, `order_event` |
| `V6__catalog_30_products.sql` | `demo/` (opt-in) | Mở rộng catalog demo lên 30 sản phẩm `PUBLISHED` + 1 `DRAFT`, ảnh WebP 4:5 (`MG-CATALOG-30`) | 23 sản phẩm mới + cập nhật media 30/30 sản phẩm & ATP >= 8 |

---

## 2. Sơ đồ ERD Tổng quan & Theo Module

- **ERD-00 Tổng quan toàn hệ thống (21 bảng thực tế):** [ERD-00-system-overview.svg](./uml/erd/ERD-00-system-overview.svg)
- **ERD-01 Định danh & Xác thực (`V1`):** [ERD-01-identity-auth.svg](./uml/erd/ERD-01-identity-auth.svg)
- **ERD-02 Catalog, Giá & Tồn kho (`V2`):** [ERD-02-catalog-pricing-inventory.svg](./uml/erd/ERD-02-catalog-pricing-inventory.svg)
- **ERD-03 Giỏ hàng (`V4`):** [ERD-03-cart.svg](./uml/erd/ERD-03-cart.svg)
- **ERD-04 Đơn hàng, Thanh toán & Giữ tồn (`V5`):** [ERD-04-order-payment-reservation.svg](./uml/erd/ERD-04-order-payment-reservation.svg)

---

## 3. Data Dictionary Chi tiết (`V1`, `V2`, `V4`, `V5`)

### 3.1 Module Định danh & Xác thực (`V1__auth_foundation.sql`)

| Bảng | Khóa chính (PK) | Khóa ngoại (FK) | Ràng buộc toàn vẹn & Chỉ mục chính |
| --- | --- | --- | --- |
| `app_user` | `id (uuid)` | — | `email_normalized` sinh tự động `UNIQUE`; `status IN ('ACTIVE','DISABLED')`; `ck_app_user_password_hash` chuẩn BCrypt `^\$2[aby]\$...`; `failed_login_attempts >= 0`; `session_version >= 0` |
| `role` | `code (varchar(32))` | — | `code ~ '^[A-Z][A-Z_]{1,31}$'`; seed `CUSTOMER`, `STAFF`, `ADMIN` |
| `user_role` | `(user_id, role_code)` | `user_id -> app_user`, `role_code -> role` | Khóa chính phức hợp |
| `refresh_token` | `id (uuid)` | `user_id -> app_user`, `(parent_id, user_id, family_id)`, `(replaced_by_id, user_id, family_id)` | `token_hash` SHA-256 `UNIQUE`; `expires_at > created_at`; chống tự tham chiếu |
| `password_reset_token` | `id (uuid)` | `user_id -> app_user` | `token_hash` SHA-256 `UNIQUE`; `expires_at > created_at` |
| `email_verification_token` | `id (uuid)` | `user_id -> app_user` | `token_hash` SHA-256 `UNIQUE`; `expires_at > created_at` |
| `address` | `id (uuid)` | `user_id -> app_user` | `uq_address_default_user` (unique partial index `WHERE is_default`); `ward` cho phép `NULL` |
| `security_audit_event` | `id (uuid)` | `user_id -> app_user` (nullable) | `outcome IN ('SUCCESS','FAILURE','DENIED')`; trigger `security_audit_event_append_only` cấm `UPDATE`/`DELETE` |

### 3.2 Module Catalog, Giá & Tồn kho (`V2__catalog_foundation.sql`)

| Bảng | Khóa chính (PK) | Khóa ngoại (FK) | Ràng buộc toàn vẹn & Chỉ mục chính |
| --- | --- | --- | --- |
| `category` | `id (uuid)` | `parent_id -> category` | `code UNIQUE`, `slug UNIQUE` |
| `product` | `id (uuid)` | `category_id -> category` | `slug UNIQUE`, `status IN ('DRAFT','PUBLISHED','ARCHIVED')`, `room_ids text[]`, `style_ids text[]` |
| `product_attribute` | `id (uuid)` | — | `code UNIQUE` |
| `product_attribute_value` | `id (uuid)` | `attribute_id -> product_attribute` | `UNIQUE (attribute_id, code)` |
| `product_attribute_assignment` | `(product_id, attribute_id)` | `product_id -> product`, `attribute_id -> product_attribute` | Xác định tập thuộc tính biến thể của product |
| `sku` | `id (uuid)` | `product_id -> product` | `sku_code UNIQUE`; `status IN ('ACTIVE','DISCONTINUED')`; `fulfillment_type IN ('stock','transfer','made_to_order')`; `max_per_order BETWEEN 1 AND 10` |
| `sku_option_value` | `(sku_id, attribute_id)` | `sku_id -> sku`, `product_id -> product`, `attribute_id -> product_attribute`, `value_id -> product_attribute_value` | Trigger `DEFERRABLE` đảm bảo 1 SKU đủ mọi thuộc tính và không trùng tổ hợp option trong cùng 1 product |
| `product_media` | `id (uuid)` | `product_id -> product`, `sku_id -> sku` (nullable) | `url ~ '^https://'` (chỉ chấp nhận HTTPS) |
| `sku_price` | `id (uuid)` | `sku_id -> sku` | `amount >= 0` (`numeric(19,0)`), `currency = 'VND'`, `[effective_from, effective_to)` không chồng lấn & cấm sửa/xóa lịch sử giá |
| `warehouse` | `id (uuid)` | — | `code UNIQUE` |
| `inventory_balance` | `(sku_id, warehouse_id)` | `sku_id -> sku`, `warehouse_id -> warehouse` | `on_hand >= 0`, `reserved >= 0`, `blocked >= 0`, `CHECK (on_hand - reserved - blocked >= 0)` (bất biến không ATP âm) |

### 3.3 Module Giỏ hàng (`V4__cart_foundation.sql`)

| Bảng | Khóa chính (PK) | Khóa ngoại (FK) | Ràng buộc toàn vẹn & Chỉ mục chính |
| --- | --- | --- | --- |
| `cart` | `id (uuid)` | `customer_id -> app_user`, `merged_into_cart_id -> cart` | `ck_cart_owner`: `(customer_id IS NOT NULL) <> (guest_token_hash IS NOT NULL)`; `status IN ('ACTIVE','MERGED','EXPIRED')`; `uq_cart_active_customer` |
| `cart_item` | `id (uuid)` | `cart_id -> cart (ON DELETE CASCADE)`, `sku_id -> sku` | `quantity BETWEEN 1 AND 10`; `UNIQUE (cart_id, sku_id)`; `last_seen_unit_price` chỉ để phát hiện đổi giá |

### 3.4 Module Đơn hàng, Thanh toán & Giữ tồn (`V5__demo_checkout_orders_payments.sql`)

| Bảng | Khóa chính (PK) | Khóa ngoại (FK) | Ràng buộc toàn vẹn & Chỉ mục chính |
| --- | --- | --- | --- |
| `commerce_order` | `id (uuid)` | `customer_id -> app_user`, `cart_id -> cart (ON DELETE SET NULL)` | `order_number UNIQUE`; `UNIQUE (idempotency_scope, idempotency_key)`; `total = subtotal + shipping_fee`; 6 cột trạng thái độc lập (`order_status`, `payment_status`, `fulfillment_status`, `installation_status`, `return_status`, `refund_status`); trigger `order_snapshot` khóa cứng thông tin snapshot |
| `order_item` | `id (uuid)` | `order_id -> commerce_order`, `sku_id -> sku` | `UNIQUE (order_id, sku_id)`; `quantity BETWEEN 1 AND 10`; `subtotal = unit_price * quantity`; trigger `order_item_snapshot` cấm `UPDATE`/`DELETE` |
| `payment_attempt` | `id (uuid)` | `order_id -> commerce_order` | `provider_reference UNIQUE`; `UNIQUE (order_id, idempotency_key)`; `uq_payment_attempt_succeeded_order`; trigger `payment_attempt_history` cấm đổi tiền/trạng thái kết thúc |
| `payment_event` | `id (uuid)` | `attempt_id -> payment_attempt` | `provider_event_id UNIQUE`; `status IN ('SUCCEEDED','FAILED','CANCELLED')`; trigger `payment_event_append_only` cấm `UPDATE`/`DELETE` |
| `inventory_reservation` | `(order_id, sku_id, warehouse_id)` | `order_id -> commerce_order`, `(sku_id, warehouse_id) -> inventory_balance`, `(order_id, sku_id) -> order_item` | `status IN ('ACTIVE','RELEASED','CONSUMED','EXPIRED')`; `quantity BETWEEN 1 AND 10` |
| `order_event` | `id (uuid)` | `order_id -> commerce_order` | `details jsonb`; trigger `order_event_append_only` cấm `UPDATE`/`DELETE` |

---

## 4. Các Bảng Dự Kiến Cho Giai Đoạn Sau (Chưa Triển Khai)

Theo SRS v1.0, các bảng sau được định hướng bổ sung ở các migration tiếp theo (không vẽ trong `ERD-00..04` hiện tại):
- **Kho vận & Giao lắp:** `inventory_ledger`, `fulfillment_order`, `shipment`, `shipment_event`, `installation_schedule`.
- **Hậu mãi & Hoàn tiền:** `after_sales_case`, `after_sales_item`, `return_inspection`, `refund_request`.
- **Khuyến mãi & Tương tác:** `promotion`, `voucher`, `voucher_redemption`, `product_review`, `wishlist_item`.
- **Quản trị & Quyền riêng tư:** `audit_log` (nghiệp vụ), `cms_page`, `cms_redirect`, `user_consent`, `dsar_request`, `notification_outbox`.
