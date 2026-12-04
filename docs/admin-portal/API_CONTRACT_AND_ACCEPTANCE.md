# API Contract, Validation & Acceptance Criteria — Admin Portal (`MG-017A`)

**Quy ước chung:**
- Mọi endpoint quản trị đặt dưới tiền tố `/api/v1/admin/**`, trả về chuẩn `Envelope<T>` (`{ "data": ..., "meta": ... }`) tương thích với storefront backend hiện tại.
- Xác thực bằng Bearer JWT (`role IN ['ADMIN','OPERATIONS','WAREHOUSE','CUSTOMER_SERVICE']`), kiểm tra RBAC ở cả Gateway/Security Filter và Method-level (`@PreAuthorize`).
- Mọi thao tác ghi (`POST`, `PUT`, `PATCH`, `DELETE`) bắt buộc ghi `security_audit_event` (hoặc bảng `admin_audit_log`).

---

## 1. Đề xuất API Contract theo phân hệ

| Phân hệ | Method & Endpoint | Quyền tối thiểu | Request / Query chính | Response / Ràng buộc |
| --- | --- | --- | --- | --- |
| **1. Auth** | `POST /api/v1/admin/auth/login` | Public (Staff only) | `{ email, password, otpCode? }` | Trả JWT nội bộ + thông tin `roles`. Chặn `CUSTOMER` bằng `403 ADMIN_ACCESS_DENIED`. |
| **2. Dashboard** | `GET /api/v1/admin/dashboard?range=7d\|30d` | All 4 Admin roles | `range` (`7d`, `30d`, `month`) | Trả tách biệt `orderedGmvVnd` (Doanh số đặt hàng) và `capturedRevenueVnd` (Tiền thực thu `payment_status=PAID`), `pendingOrdersCount`, `lowStockSkus`, `series[]`. |
| **3.4. Products** | `GET /api/v1/admin/products?page=1&pageSize=20&q=&status=` | All 4 Admin roles | `page` (`>=1`), `pageSize` (`1..50`), `status` | Danh sách sản phẩm kèm `skuCount`, `minPrice`, `maxPrice`, `totalAtp`. |
| **3.4. Products** | `POST /api/v1/admin/products` | `OPERATIONS` | `{ name, slug, categoryId, room, style, material, description }` | Tạo sản phẩm trạng thái mặc định `DRAFT`. Kiểm tra `slug` duy nhất (`409 SLUG_EXISTS`). |
| **3.4. Products** | `PATCH /api/v1/admin/products/{id}` | `OPERATIONS` | `{ name?, status?: 'DRAFT'\|'PUBLISHED'\|'ARCHIVED', ... }` | Không cho `PUBLISHED` nếu chưa có ít nhất 1 `sku` active, 1 `sku_price` và 1 `product_media`. **Không có endpoint `DELETE` vật lý.** |
| **5. SKUs** | `GET /api/v1/admin/products/{id}/skus` | All 4 Admin roles | — | Danh sách `sku` + `sku_option_value` + giá hiệu lực + `ATP`. |
| **5. SKUs** | `POST /api/v1/admin/products/{id}/skus` | `OPERATIONS` | `{ skuCode, options: [{ attributeId, valueId }], active }` | `skuCode` duy nhất (`409 SKU_CODE_EXISTS`); tổ hợp `options` duy nhất trong sản phẩm. |
| **5. SKUs** | `PATCH /api/v1/admin/skus/{skuId}` | `OPERATIONS` | `{ active?, options? }` | Ngừng bán SKU (`active=false`) thay vì xóa cứng. |
| **6. Media** | `POST /api/v1/admin/products/{id}/media` | `OPERATIONS` | `{ url, altText, isPrimary, sortOrder }` | Kiểm tra URL hợp lệ, tự động hạ `isPrimary` của ảnh cũ nếu ảnh mới đặt làm chính. |
| **6. Media** | `PATCH /api/v1/admin/products/{id}/media/reorder` | `OPERATIONS` | `{ orderedIds: UUID[] }` | Cập nhật `sort_order` hàng loạt trong 1 transaction. |
| **7. Categories** | `GET /api/v1/admin/categories` | `ADMIN`, `OPERATIONS`, `WAREHOUSE` | — | Cây danh mục kèm `productCount`. |
| **7. Categories** | `POST /api/v1/admin/categories` / `PATCH /api/v1/admin/categories/{id}` | `OPERATIONS` | `{ name, slug, parentId?, active? }` | Chặn vòng lặp cha-con (`422 CATEGORY_CYCLE`). |
| **8. Pricing** | `GET /api/v1/admin/pricing?skuId=&status=` | `OPERATIONS`, `ADMIN` | `skuId`, `status` | Danh sách `sku_price` kèm `validFrom`, `validTo`. |
| **8. Pricing** | `POST /api/v1/admin/pricing` | `OPERATIONS` | `{ skuId, basePrice, salePrice?, validFrom, validTo? }` | `basePrice > 0`, số nguyên VND; `salePrice <= basePrice`; chặn chồng lấn thời gian trên cùng `skuId` (`409 PRICE_WINDOW_OVERLAP`). |
| **9. Inventory** | `GET /api/v1/admin/inventory?warehouseId=&lowStockOnly=` | All 4 Admin roles | `warehouseId`, `lowStockOnly` | Trả `onHand`, `reserved`, `blocked`, `atp = onHand - reserved - blocked`. |
| **9. Inventory** | `POST /api/v1/admin/inventory/adjustments` | `WAREHOUSE` (Đề xuất), `ADMIN` (Duyệt) | `{ skuId, warehouseId, deltaOnHand, deltaBlocked, reason, idempotencyKey }` | Bắt buộc `reason` (`>= 10` ký tự); kiểm tra `atp >= 0` (`409 INSUFFICIENT_ATP`). Nếu `|delta| > ngưỡng`, tạo bản ghi `PENDING_APPROVAL` chờ `ADMIN` duyệt (`POST .../approve`). |
| **10. Orders** | `GET /api/v1/admin/orders?page=1&size=20&orderStatus=&paymentStatus=` | All 4 Admin roles | `page`, `size`, filters | Danh sách đơn `commerce_order`; che PII theo vai trò. |
| **10. Orders** | `GET /api/v1/admin/orders/{orderNumber}` | All 4 Admin roles | — | Chi tiết 6 trạng thái độc lập, `order_item`, `payment_attempt`, `order_event`. |
| **10. Orders** | `PATCH /api/v1/admin/orders/{orderNumber}/fulfillment` | `WAREHOUSE` | `{ fulfillmentStatus, trackingCode?, note? }` | Chỉ cập nhật chiều giao vận/lắp đặt. **Tuyệt đối không nhận `paymentStatus` trực tiếp.** |
| **10. Orders** | `POST /api/v1/admin/orders/{orderNumber}/notes` / `/hold` | `CUSTOMER_SERVICE`, `ADMIN` | `{ note, holdReason? }` | Ghi `order_event` và cập nhật trạng thái hold/release. |
| **11. Customers** | `GET /api/v1/admin/customers?q=&page=1` / `GET .../{id}` | `CUSTOMER_SERVICE`, `ADMIN` | `q`, `page` | Danh sách che bớt Email/SĐT; xem chi tiết ghi Audit Log `PII_VIEWED`. |
| **12. Staff** | `GET /api/v1/admin/staff` / `POST` / `PATCH /api/v1/admin/staff/{id}` | `ADMIN` | `{ email, fullName, roles[], active }` | Không cho tự bỏ quyền `ADMIN` cuối cùng (`409 LAST_ADMIN_REQUIRED`). |

---

## 2. Quy tắc Validation & Error Codes chuẩn

- **`400 BAD_REQUEST`:** Thiếu trường bắt buộc, giá không phải số nguyên dương VND, lý do điều chỉnh kho `< 10` ký tự.
- **`401 UNAUTHORIZED` / `403 FORBIDDEN`:** Token hết hạn, tài khoản `CUSTOMER` đăng nhập Admin, hoặc vai trò không đủ quyền (`ADMIN` vs `OPERATIONS` vs `WAREHOUSE` vs `CUSTOMER_SERVICE`).
- **`409 CONFLICT`:** Trùng `slug`/`skuCode`, chồng lấn khung giá `sku_price`, điều chỉnh làm `ATP < 0`, hoặc vi phạm ràng buộc `LAST_ADMIN_REQUIRED`.
- **`422 UNPROCESSABLE_ENTITY`:** Xuất bản sản phẩm khi thiếu SKU/giá/ảnh, hoặc tạo vòng lặp cây danh mục.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria — AC)

1. **AC-01 (RBAC Isolation):** Tài khoản `CUSTOMER` đăng nhập `/admin/login` bị từ chối `403`. Tài khoản `WAREHOUSE` không thấy menu Nhân sự/Khách hàng và gọi API `/api/v1/admin/staff` nhận `403`.
2. **AC-02 (Dashboard Dual Metrics):** Dashboard hiển thị đồng thời **Doanh số đặt hàng** (gồm đơn COD `CONFIRMED/UNPAID`) và **Tiền thực thu** (chỉ tính `payment_status = PAID`) với giá trị tách bạch và giải thích rõ.
3. **AC-03 (Order History Preservation):** Sản phẩm đã có trong `order_item` không thể xóa vật lý; nút lưu trữ chuyển trạng thái sang `ARCHIVED` và ẩn khỏi storefront nhưng giữ nguyên dữ liệu đơn hàng cũ.
4. **AC-04 (Payment Status Protection):** Giao diện chi tiết đơn hàng hiển thị `payment_status` ở dạng chỉ đọc; mọi request cố tình gửi `paymentStatus` qua API cập nhật đơn đều bị từ chối.
5. **AC-05 (Inventory ATP Invariant):** Điều chỉnh tồn kho khiến `on_hand - reserved - blocked < 0` bị chặn (`409`); điều chỉnh vượt ngưỡng yêu cầu `ADMIN` phê duyệt trước khi cộng/trừ `inventory_balance`.
6. **AC-06 (Responsive & Tiếng Việt):** Toàn bộ 12 màn hình hiển thị tiếng Việt tự nhiên, hoạt động mượt trên Desktop (`1440px`) và Mobile (`390px`) với Sidebar drawer và Breadcrumb chính xác.
