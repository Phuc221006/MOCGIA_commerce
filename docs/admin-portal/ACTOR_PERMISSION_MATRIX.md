# Actor / Permission Matrix — Admin Portal (`MG-017A`)

**Phạm vi vai trò nội bộ:**
1. **`ADMIN` (Quản trị viên hệ thống):** Toàn quyền quản trị nhân sự, phân quyền RBAC, cấu hình, nhật ký kiểm toán, phê duyệt Maker-Checker.
2. **`OPERATIONS` (Nhân viên vận hành / Merchandising):** Quản lý danh mục, sản phẩm, SKU, hình ảnh, bảng giá; xem dashboard đặt hàng.
3. **`WAREHOUSE` (Nhân viên kho & Điều phối):** Quản lý tồn kho, đề xuất điều chỉnh kho, cập nhật trạng thái đóng gói/giao hàng/lắp đặt trên đơn hàng.
4. **`CUSTOMER_SERVICE` (Nhân viên CSKH):** Tra cứu đơn hàng, khách hàng, ghi chú xử lý ngoại lệ, tạm giữ/nhả đơn, tiếp nhận yêu cầu hậu mãi.

---

## 1. Ma trận phân quyền chi tiết (RBAC Matrix)

*Ký hiệu:* `R` = Xem (Read), `C` = Tạo (Create), `U` = Cập nhật (Update), `P` = Xuất bản/Phê duyệt (Publish/Approve), `A` = Lưu trữ/Vô hiệu hóa (Archive/Disable), `—` = Không có quyền (`403 Forbidden`).

| Phân hệ / Màn hình | `ADMIN` | `OPERATIONS` | `WAREHOUSE` | `CUSTOMER_SERVICE` | Ghi chú ràng buộc |
| --- | --- | --- | --- | --- | --- |
| **1. Admin Login (`/admin/login`)** | R, C | R, C | R, C | R, C | Tài khoản `CUSTOMER` bị chặn `403`. |
| **2. Dashboard tổng quan (`/admin`)** | R (Full) | R (Catalog/Sales) | R (Ops/Stock) | R (Order/CSKH) | Mọi vai trò thấy số liệu theo phạm vi; `WAREHOUSE` ẩn doanh thu chi tiết nếu PO yêu cầu. |
| **3. Danh sách sản phẩm (`/admin/products`)** | R | R, A | R | R | Không có quyền xóa cứng (`DELETE` bị cấm nếu đã có lịch sử đơn). |
| **4. Thêm / Sửa sản phẩm (`/admin/products/*`)** | R | R, C, U, P, A | — | — | `OPERATIONS` sở hữu vòng đời `DRAFT -> PUBLISHED -> ARCHIVED`. |
| **5. Quản lý SKU & Biến thể (`/admin/skus`)** | R | R, C, U, A | R | R | `WAREHOUSE` chỉ xem mã SKU để đối chiếu kho. |
| **6. Quản lý hình ảnh (`/admin/products/*/media`)** | R | R, C, U, A | — | — | Chỉ `OPERATIONS` chỉnh sửa media sản phẩm. |
| **7. Quản lý danh mục (`/admin/categories`)** | R | R, C, U, A | R | — | Không vô hiệu hóa danh mục khi chưa xử lý sản phẩm con (hoặc cảnh báo). |
| **8. Quản lý giá bán (`/admin/pricing`)** | R, P | R, C, U, A | — | R | `OPERATIONS` cấu hình giá VND; `ADMIN` có thể xem/duyệt nếu bật Maker-Checker. |
| **9. Quản lý tồn kho (`/admin/inventory`)** | R, P (Duyệt) | R | R, C, U | R | `WAREHOUSE` tạo điều chỉnh kho; điều chỉnh vượt ngưỡng cần `ADMIN` duyệt (`P`). |
| **10. Danh sách & Chi tiết đơn hàng (`/admin/orders`)** | R | R (Hạn chế PII) | R, U (Fulfillment) | R, U (Notes/Hold) | **Không vai trò nào được sửa trực tiếp `payment_status` tùy tiện.** |
| **11. Quản lý khách hàng (`/admin/customers`)** | R, U (Khóa) | — | — | R (PII có log) | Xem chi tiết PII khách hàng ghi Audit Log bắt buộc. |
| **12. Nhân viên & Phân quyền (`/admin/staff`)** | R, C, U, A | — | — | — | Duy nhất `ADMIN`; không cho tự hạ quyền `ADMIN` cuối cùng. |

---

## 2. Nguyên tắc bất biến & Kiểm soát rủi ro (Security Invariants)

1. **Chống chỉnh sửa thanh toán tùy tiện:** Không cung cấp API hay nút UI `PATCH payment_status` tự do. Trạng thái thanh toán chỉ chuyển đổi thông qua:
   - Sự kiện cổng thanh toán đã xác thực chữ ký/idempotency;
   - Quy trình đối soát thu tiền COD gắn với xác nhận giao hàng thành công;
   - Quy trình hoàn tiền đã qua phê duyệt Maker-Checker.
2. **Bảo toàn lịch sử đơn hàng:** `product`, `sku`, `category` chỉ hỗ trợ `ARCHIVE` / `INACTIVE`, không hỗ trợ xóa vật lý (`DELETE`) khi đã phát sinh `order_item`.
3. **Audit Log bất biến:** Mọi thao tác `C/U/P/A` trong Admin Portal đều ghi vào nhật ký kiểm toán kèm `actor_id`, `role`, `action`, `target_id`, `before/after`, `ip_address`, `timestamp`.
4. **Phân tách nhiệm vụ (Separation of Duties):** Người đề xuất điều chỉnh kho lớn (`WAREHOUSE`) không thể tự phê duyệt (`ADMIN`).
