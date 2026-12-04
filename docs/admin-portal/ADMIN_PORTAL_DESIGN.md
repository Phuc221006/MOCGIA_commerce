# Thiết Kế Admin Portal — Mộc Gia Commerce (`MG-017A`)

**Nhánh thiết kế:** `design/admin-portal`  
**Trạng thái:** Design & Business Analysis *(Chưa triển khai production business code)*  
**Nguồn đối chiếu:** `docs/SRS/MocGia_SRS_v1.0.docx` *(Pending Approval)*, `backend/src/main/resources/db/migration/schema/V1..V5*.sql`, `frontend/package.json`.

---

## 1. Đề xuất Component Library & Kiến trúc Giao diện

### 1.1 Tech Stack & Component Library (tương thích `frontend/package.json`)
Hiện tại `frontend` sử dụng **Next.js `16.4.6`** (App Router), **React `19.3.0`**, **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`) và **TypeScript `^5`**.

| Thành phần | Thư viện đề xuất | Lý do lựa chọn |
| --- | --- | --- |
| **UI Primitives & Design System** | **shadcn/ui** (Radix UI + Tailwind CSS v4) | Không khóa vendor, copy source vào `src/components/ui/`, tương thích hoàn toàn React 19 + Tailwind v4, hỗ trợ Accessibility (ARIA, keyboard nav) cho bảng/dialog/drawer. |
| **Biểu tượng (Icons)** | **lucide-react** | Nhẹ, nét mảnh đồng bộ phong cách tối giản của Mộc Gia, tree-shaking tốt. |
| **Bảng dữ liệu (Data Grid)** | **@tanstack/react-table** | Hỗ trợ phân trang server-side, sắp xếp, lọc đa cột, ẩn/hiện cột cho các màn hình Sản phẩm, SKU, Tồn kho, Đơn hàng, Khách hàng. |
| **Biểu đồ Dashboard** | **recharts** (hoặc SVG chart nhẹ) | Hiển thị trực quan biểu đồ so sánh **Doanh số đặt hàng** và **Tiền thực thu** theo ngày/tuần. |
| **Form & Validation** | **react-hook-form** + **zod** | Validate phía client đồng bộ với schema BE, giảm re-render trên form nhiều biến thể/SKU. |

### 1.2 Bố cục tổng thể (Responsive Shell)
- **Phong cách:** Hiện đại, chuyên nghiệp, tối giản — nền trắng/xám ấm nhạt (`#FAFAFA` / `#FFFFFF`), viền mảnh (`#E5E7EB`), chữ đen than (`#111827`), nhấn sắc gỗ trầm (`#7C4D2B`) cho hành động chính, badge trạng thái rõ ràng.
- **Desktop (`>= 1024px`):**
  - **Sidebar trái cố định (240px, có thể thu gọn còn 64px):** Logo Mộc Gia Admin, 6 nhóm menu chính (ẩn/hiện theo RBAC của vai trò đăng nhập).
  - **Top Header (56px):** Nút thu gọn Sidebar, **Breadcrumb** động (`Admin / Đơn hàng / MG-8F2A...`), ô tìm kiếm nhanh mã đơn/SKU, huy hiệu vai trò (`ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`), thông tin nhân viên & Đăng xuất.
  - **Main Content Area:** Padding `24px`, tối đa `1440px`, hỗ trợ cuộn ngang bảng dữ liệu khi nhiều cột.
- **Tablet & Mobile (`< 1024px`):** Sidebar chuyển thành Drawer trượt; bảng chuyển sang dạng cuộn ngang có cột đầu cố định (`sticky left`) hoặc thẻ tóm tắt.

---

## 2. Thiết kế chi tiết 12 màn hình Admin Portal

### Màn hình 1: Admin Login (`/admin/login`)
- **Mục tiêu:** Xác thực nhân sự nội bộ (`ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`) với cơ chế sẵn sàng MFA.
- **Wireframe cấu trúc:**
  - Card căn giữa nền sáng tối giản: Logo Mộc Gia Admin -> Input Email nội bộ -> Input Mật khẩu -> Nút `Đăng nhập` -> *(Bước 2 nếu bật MFA)* Nhập mã OTP 6 số.
  - Chặn tài khoản `CUSTOMER` đăng nhập vào cổng quản trị (`403 Forbidden`).

### Màn hình 2: Dashboard Tổng quan (`/admin`)
- **Mục tiêu:** Theo dõi sức khỏe kinh doanh và vận hành tức thì, **tách bạch tuyệt đối hai chỉ số tài chính cốt lõi**.
- **KPI Cards (Hàng 1 — 4 thẻ):**
  1. **Doanh số đặt hàng (Ordered GMV):** Tổng giá trị các đơn đã đặt hợp lệ (trừ đơn `EXPIRED`/`CANCELLED` trước thanh toán), ghi chú rõ *"Gồm cả đơn COD chưa thu tiền"*.
  2. **Tiền thực thu (Captured Revenue):** Tổng tiền của các đơn có `payment_status = PAID` (đã xác nhận thu tiền thực tế), hiển thị tỷ lệ thực thu / doanh số đặt hàng.
  3. **Đơn chờ xử lý / Giữ tồn sắp hết hạn:** Số đơn `CONFIRMED` chờ đóng gói + đơn `PENDING_PAYMENT` đang giữ tồn 15 phút.
  4. **Cảnh báo tồn kho thấp:** Số SKU có `ATP <= ngưỡng cảnh báo`.
- **Biểu đồ & Bảng nhanh (Hàng 2):**
  - Biểu đồ cột/đường đôi 7/30 ngày: **Doanh số đặt hàng** vs **Tiền thực thu**.
  - Bảng mini: 5 đơn hàng mới nhất & 5 SKU sắp hết hàng.

### Màn hình 3: Danh sách sản phẩm (`/admin/products`)
- **Mục tiêu:** Tìm kiếm, lọc, theo dõi trạng thái xuất bản và lưu trữ sản phẩm.
- **Cột bảng:** Ảnh thumb (4:5), Tên sản phẩm, Danh mục, Số SKU, Khoảng giá (VND), Tổng ATP, Trạng thái (`DRAFT`, `PUBLISHED`, `ARCHIVED`), Hành động (`Sửa`, `Quản lý SKU`, `Lưu trữ`).
- **Quy tắc bất biến:** **Không có nút Xóa cứng (Hard Delete)** nếu sản phẩm đã từng có đơn hàng hoặc bất kỳ lịch sử nào; chỉ cho phép chuyển `ARCHIVED` (ngừng kinh doanh) để bảo toàn ảnh chụp đơn hàng (`order_item`).

### Màn hình 4: Thêm và chỉnh sửa sản phẩm (`/admin/products/new`, `/admin/products/[id]`)
- **Mục tiêu:** Biên tập thông tin sản phẩm gốc (`product`) và thuộc tính phân loại.
- **Bố cục 2 cột:**
  - *Cột chính (trái):* Tên sản phẩm, Slug (tự sinh, kiểm tra duy nhất), Mô tả ngắn, Mô tả chi tiết, Thông số chất liệu/kích thước chuẩn.
  - *Cột phụ (phải):* Trạng thái (`DRAFT` / `PUBLISHED` / `ARCHIVED`), Danh mục chính, Không gian phòng (`room`), Phong cách (`style`), Nút `Lưu nháp` / `Xuất bản`.
- **Tab điều hướng phụ (khi đang sửa):** `Thông tin chung` | `SKU & Biến thể` | `Hình ảnh` | `Giá bán`.

### Màn hình 5: Quản lý SKU và biến thể (`/admin/products/[id]/skus` & `/admin/skus`)
- **Mục tiêu:** Quản lý đơn vị bán hàng thực tế (`sku` + `sku_option_value`).
- **Tính năng:** Tạo tổ hợp thuộc tính (Màu sắc, Chất liệu, Kích thước), sinh/nhập mã `sku_code` duy nhất, kích hoạt/tạm ngừng từng SKU, xem nhanh giá hiệu lực và ATP.
- **Quy tắc:** Mỗi tổ hợp thuộc tính trong một sản phẩm là duy nhất; không cho xóa SKU đã phát sinh `order_item`.

### Màn hình 6: Quản lý hình ảnh sản phẩm (`/admin/products/[id]/media`)
- **Mục tiêu:** Quản lý thư viện ảnh (`product_media`) chuẩn tỷ lệ `4:5` WebP.
- **Tính năng:** Tải ảnh lên / gắn URL, kéo thả sắp xếp thứ tự hiển thị (`sort_order`), chọn 1 ảnh làm **Ảnh đại diện (Primary)**, nhập `alt_text` cho SEO & Accessibility.

### Màn hình 7: Quản lý danh mục (`/admin/categories`)
- **Mục tiêu:** Quản lý cây danh mục (`category` — hỗ trợ danh mục cha/con).
- **Tính năng:** Bảng cây phân cấp, Thêm/Sửa danh mục (Tên, Slug, Danh mục cha, Thứ tự, Trạng thái `ACTIVE`/`INACTIVE`). Không xóa danh mục đang có sản phẩm; chuyển `INACTIVE` kèm cảnh báo.

### Màn hình 8: Quản lý giá bán (`/admin/pricing`)
- **Mục tiêu:** Cấu hình bảng giá theo từng SKU (`sku_price`), đơn vị VND số nguyên.
- **Cột bảng:** Mã SKU, Tên sản phẩm/biến thể, Giá gốc, Giá khuyến mãi (tùy chọn), Hiệu lực từ (`valid_from`), Hiệu lực đến (`valid_to`), Trạng thái (`ACTIVE`, `SCHEDULED`, `EXPIRED`).
- **Quy tắc:** Kiểm tra không chồng lấn khung giờ hiệu lực trên cùng SKU; `sale_price <= base_price`; `> 0`.

### Màn hình 9: Quản lý tồn kho (`/admin/inventory`)
- **Mục tiêu:** Theo dõi và điều chỉnh tồn kho theo kho (`warehouse`, `inventory_balance`).
- **Cột bảng:** Mã SKU, Kho, Tồn thực tế (`on_hand`), Đang giữ (`reserved`), Đang khóa (`blocked`), **Khả dụng (`ATP = on_hand - reserved - blocked`)**, Ngưỡng cảnh báo.
- **Điều chỉnh tồn kho:** Nhập lý do bắt buộc + số lượng tăng/giảm (`on_hand` hoặc `blocked`). Điều chỉnh vượt ngưỡng (ví dụ `|delta| > 10` hoặc giá trị lớn) chuyển trạng thái **Chờ Quản trị viên duyệt (Maker-Checker)**. Tuyệt đối không cho sửa làm `ATP < 0`.

### Màn hình 10: Danh sách và chi tiết đơn hàng (`/admin/orders`, `/admin/orders/[orderNumber]`)
- **Mục tiêu:** Theo dõi, xử lý vận hành đơn hàng theo mô hình **6 trạng thái độc lập**.
- **Danh sách đơn:** Lọc theo `order_status`, `payment_status`, `fulfillment_status`, phương thức (`COD`/`SIMULATOR`), khoảng ngày, tìm theo mã đơn/SĐT/email.
- **Chi tiết đơn hàng:**
  - Hiển thị đủ 6 chiều trạng thái: `Đơn hàng`, `Thanh toán`, `Giao vận`, `Lắp đặt`, `Đổi trả`, `Hoàn tiền`.
  - **Khóa bảo vệ thanh toán:** Trường `payment_status` ở chế độ **CHỈ ĐỌC (Read-only)** — **không có dropdown sửa tay trạng thái thanh toán tùy tiện**. Mọi thay đổi thanh toán chỉ đến từ sự kiện cổng thanh toán hợp lệ, xác nhận thu tiền COD gắn biên bản giao nhận (giai đoạn fulfillment), hoặc quy trình hoàn tiền được duyệt.
  - Danh sách `order_item` (ảnh chụp tại thời điểm đặt), địa chỉ giao hàng (`shipping_snapshot`), lịch sử `payment_attempt` và dòng thời gian `order_event`.
  - Khu vực thao tác nghiệp vụ (theo vai trò): Ghi chú nội bộ, Tạm giữ/Nhả đơn (CSKH), Chuẩn bị hàng/Xác nhận giao vận (Kho).

### Màn hình 11: Quản lý khách hàng (`/admin/customers`, `/admin/customers/[id]`)
- **Mục tiêu:** Tra cứu hồ sơ khách hàng (`app_user` vai trò `CUSTOMER`) phục vụ CSKH và vận hành.
- **Tính năng:** Danh sách khách hàng (Họ tên, Email, SĐT, Trạng thái xác minh, Số đơn, Tổng chi tiêu).
- **Bảo vệ PII:** Che một phần Email/SĐT trên danh sách; chỉ CSKH/ADMIN được xem chi tiết khi mở hồ sơ (ghi audit log khi xem/xuất). Không cho phép sửa trực tiếp mật khẩu hay dữ liệu đơn hàng cũ từ đây.

### Màn hình 12: Quản lý nhân viên và phân quyền (`/admin/staff`)
- **Mục tiêu:** Chỉ dành cho `ADMIN` quản lý nhân sự nội bộ, gán vai trò RBAC (`ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`), trạng thái MFA và xem nhật ký hành động (`security_audit_event`).
- **Quy tắc an toàn:** Không cho `ADMIN` tự hạ quyền hoặc khóa tài khoản `ADMIN` hoạt động cuối cùng của hệ thống.

---

## 3. Các quyết định nghiệp vụ cần Product Owner phê duyệt (`PO_DECISION_REQUIRED`)

| Mã quyết định | Nội dung cần phê duyệt | Phương án đề xuất | Ảnh hưởng |
| --- | --- | --- | --- |
| `PO-DEC-ADM-01` | **Bắt buộc MFA cho toàn bộ tài khoản nội bộ ngay từ MVP Admin?** | Bắt buộc MFA (`TOTP`) cho `ADMIN` ngay; cho phép `OPERATIONS`/`WAREHOUSE`/`CSKH` bật tùy chọn ở giai đoạn đầu hoặc bắt buộc toàn bộ. | Màn hình 1 & 12, Auth backend |
| `PO-DEC-ADM-02` | **Ngưỡng Maker-Checker khi điều chỉnh tồn kho & hoàn tiền** | Điều chỉnh tồn kho `|delta| > 20` đơn vị hoặc giá trị `> 50.000.000 VND` phải có `ADMIN` duyệt. | Màn hình 9 & 10 |
| `PO-DEC-ADM-03` | **Cơ chế chuyển trạng thái `PAID` cho đơn COD** | Chỉ chuyển `payment_status = PAID` khi `fulfillment_status = DELIVERED` và nhân viên kho/đối tác vận chuyển xác nhận đã thu hộ COD (không có nút sửa tay độc lập). | Màn hình 10 |
| `PO-DEC-ADM-04` | **Mức độ che dữ liệu PII khách hàng theo vai trò** | `WAREHOUSE` chỉ thấy Tên + Địa chỉ giao hàng (che Email); `OPERATIONS` không thấy danh sách khách hàng chi tiết; `CSKH` và `ADMIN` thấy đầy đủ có ghi Audit Log. | Màn hình 10 & 11 |
| `PO-DEC-ADM-05` | **Chính sách vòng đời sản phẩm (`ARCHIVE` vs `DELETE`)** | Cấm xóa cứng mọi `product`/`sku` đã có `order_item` hoặc `cart_item`; chỉ cho `ARCHIVE`. | Màn hình 3 & 5 |
