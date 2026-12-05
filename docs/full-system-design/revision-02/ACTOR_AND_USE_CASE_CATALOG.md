# Danh Mục Actor & Use Case — Mộc Gia Commerce (`revision-02`)

**Chuẩn áp dụng:** UML 2.5.1  
**Quy mô:** 12 sơ đồ Use Case (`UC-00A`, `UC-00B`, `UC-01`..`UC-10`) — **44 Use Case** (31 hiện hành, 13 dự kiến theo SRS v1.0).  
**Nguyên tắc cốt lõi:** Tách bạch hoàn toàn phạm vi **Hiện hành** và **Dự kiến**; loại bỏ các thành phần nội bộ (`Scheduler`, `DemoPaymentController`, `Database`, `API`) và dịch vụ chưa tích hợp (`Dịch vụ Email`) khỏi sơ đồ hiện trạng.

---

## 1. Actor Catalog (Danh mục Tác nhân)

### 1.1 Tác nhân phạm vi hiện hành

| Mã Actor | Tên Actor | Quan hệ kế thừa | Vai trò nghiệp vụ |
| --- | --- | --- | --- |
| `ACT-SHOPPER` | **Người mua hàng** | Actor tổng quát (Abstract) | Đại diện cho mọi người dùng mua sắm: khám phá trang chủ, tra cứu sản phẩm, quản lý giỏ hàng, đặt hàng, thanh toán và xem chi tiết đơn hàng. |
| `ACT-GUEST` | **Khách vãng lai** | Chuyên biệt hóa từ `Người mua hàng` | Người mua chưa đăng nhập; có thêm mục tiêu đăng ký, xác minh email, đăng nhập, khôi phục/đặt lại mật khẩu và tra cứu đơn hàng bằng mã đơn. |
| `ACT-CUST` | **Khách hàng** | Chuyên biệt hóa từ `Người mua hàng` | Người mua đã đăng nhập; có thêm mục tiêu đăng xuất, quản lý hồ sơ cá nhân, sổ địa chỉ, xem lịch sử đơn hàng và (dự kiến) hủy đơn, đổi trả, đánh giá. |

### 1.2 Tác nhân phạm vi dự kiến (SRS v1.0)

| Mã Actor | Tên Actor | Loại | Vai trò nghiệp vụ |
| --- | --- | --- | --- |
| `ACT-ADMIN` | **Quản trị viên** | Nội bộ | Quản lý tài khoản nhân sự, phân quyền RBAC/MFA, cấu hình hệ thống, xem báo cáo & nhật ký kiểm toán, phê duyệt hoàn tiền. |
| `ACT-OPS` | **Nhân viên vận hành** | Nội bộ | Quản lý danh mục, sản phẩm, bảng giá, nội dung CMS, khuyến mãi và kiểm duyệt đánh giá. |
| `ACT-WH` | **Nhân viên kho** | Nội bộ | Quản lý tồn kho đa kho, điều chuyển, đóng gói, bàn giao vận chuyển và điều phối giao lắp. |
| `ACT-CSKH` | **Nhân viên CSKH** | Nội bộ | Hỗ trợ tra cứu, xử lý ngoại lệ đơn hàng và thẩm định yêu cầu đổi trả/hoàn tiền. |
| `ACT-EMAIL` | **Dịch vụ Email / Thông báo** | Hệ thống ngoài | Gửi email/thông báo xác minh, khôi phục mật khẩu và cập nhật đơn hàng. |
| `ACT-PSP` | **Cổng thanh toán trực tuyến** | Hệ thống ngoài | Xử lý giao dịch thanh toán trực tuyến thật và hoàn tiền. |
| `ACT-CARRIER` | **Đơn vị vận chuyển** | Hệ thống ngoài | Tiếp nhận vận đơn và đồng bộ trạng thái giao nhận thực tế. |

> **Lưu ý loại bỏ:** `Bộ lập lịch hệ thống` (`CartMaintenance`, `OrderMaintenance`) và `Payment Simulator` (`DemoPaymentController` với `@Profile({"qa","demo"})`) là các thành phần nội bộ của hệ thống backend nên không mô hình hóa làm Actor ngoài.

---

## 2. Quy ước quan hệ UML 2.5.1 áp dụng

- **Generalization (Kế thừa) & Quy tắc truy vết Actor:** `Khách vãng lai` và `Khách hàng` kế thừa từ Actor tổng quát `Người mua hàng` (mũi tên đường liền, đầu tam giác rỗng hướng về `Người mua hàng`). Chỉ các nghiệp vụ dùng chung cho cả hai trạng thái xác thực mới nối với `Người mua hàng`. Trên các sơ đồ chi tiết, đường Association có thể nối trực tiếp với Actor chuyên biệt (`Khách vãng lai`, `Khách hàng`) hoặc Actor tổng quát (`Người mua hàng`) theo quan hệ kế thừa; toàn bộ sơ đồ hiện hành (`UC-00A`, `UC-01`..`UC-08`) chỉ sử dụng 3 Actor này. Các Actor nội bộ và hệ thống ngoài dự kiến chỉ xuất hiện ở sơ đồ dự kiến (`UC-00B`, `UC-09`, `UC-10`).
- **Association (Kết hợp):** Đường liền không mũi tên nối trực tiếp giữa Actor và Use Case.
- **Không ép `«include»` / `«extend»`:** Các hành vi có điều kiện như *hợp nhất giỏ hàng khi đăng nhập* hoặc *chọn địa chỉ từ sổ địa chỉ khi đặt hàng* được đặc tả trong **Luồng thay thế** của `UC-02.3` và `UC-06.1`/`UC-06.2` để sơ đồ súc tích, không nhầm lẫn với luồng màn hình.

---

## 3. Use Case Catalog (44 Use Case)

### 3.1 Phạm vi hiện hành (31 Use Case — Sơ đồ `UC-00A`, `UC-01`..`UC-08`)

| Sơ đồ | Mã UC | Tên Use Case | Actor | Trạng thái |
| --- | --- | --- | --- | --- |
| UC-01 | `UC-01.1` | Xem trang chủ và bộ sưu tập nổi bật | Người mua hàng | IMPLEMENTED |
| UC-01 | `UC-01.2` | Tìm kiếm nhanh sản phẩm | Người mua hàng | IMPLEMENTED |
| UC-02 | `UC-02.1` | Đăng ký tài khoản | Khách vãng lai | PARTIALLY IMPLEMENTED |
| UC-02 | `UC-02.2` | Xác minh email tài khoản | Khách vãng lai | IMPLEMENTED |
| UC-02 | `UC-02.3` | Đăng nhập hệ thống | Khách vãng lai | IMPLEMENTED |
| UC-02 | `UC-02.4` | Yêu cầu khôi phục mật khẩu | Khách vãng lai | PARTIALLY IMPLEMENTED |
| UC-02 | `UC-02.5` | Đặt lại mật khẩu | Khách vãng lai | IMPLEMENTED |
| UC-02 | `UC-02.6` | Đăng xuất tài khoản | Khách hàng | IMPLEMENTED |
| UC-03 | `UC-03.1` | Xem và cập nhật hồ sơ cá nhân | Khách hàng | IMPLEMENTED |
| UC-03 | `UC-03.2` | Xem danh sách địa chỉ giao hàng | Khách hàng | IMPLEMENTED |
| UC-03 | `UC-03.3` | Thêm địa chỉ giao hàng | Khách hàng | IMPLEMENTED |
| UC-03 | `UC-03.4` | Cập nhật địa chỉ giao hàng | Khách hàng | IMPLEMENTED |
| UC-03 | `UC-03.5` | Xóa địa chỉ giao hàng | Khách hàng | IMPLEMENTED |
| UC-04 | `UC-04.1` | Xem danh sách sản phẩm | Người mua hàng | IMPLEMENTED |
| UC-04 | `UC-04.2` | Tìm kiếm sản phẩm | Người mua hàng | PARTIALLY IMPLEMENTED |
| UC-04 | `UC-04.3` | Lọc và sắp xếp sản phẩm | Người mua hàng | IMPLEMENTED |
| UC-04 | `UC-04.4` | Xem chi tiết sản phẩm | Người mua hàng | PARTIALLY IMPLEMENTED |
| UC-04 | `UC-04.5` | Chọn phiên bản sản phẩm | Người mua hàng | IMPLEMENTED |
| UC-05 | `UC-05.1` | Xem giỏ hàng | Người mua hàng | IMPLEMENTED |
| UC-05 | `UC-05.2` | Thêm sản phẩm vào giỏ hàng | Người mua hàng | IMPLEMENTED |
| UC-05 | `UC-05.3` | Cập nhật số lượng sản phẩm trong giỏ | Người mua hàng | IMPLEMENTED |
| UC-05 | `UC-05.4` | Xóa sản phẩm khỏi giỏ hàng | Người mua hàng | IMPLEMENTED |
| UC-05 | `UC-05.5` | Làm trống giỏ hàng | Người mua hàng | IMPLEMENTED |
| UC-06 | `UC-06.1` | Xem báo giá đơn hàng | Người mua hàng | IMPLEMENTED — DEMO ONLY |
| UC-06 | `UC-06.2` | Đặt hàng | Người mua hàng | IMPLEMENTED — DEMO ONLY |
| UC-07 | `UC-07.1` | Thanh toán khi nhận hàng | Người mua hàng | IMPLEMENTED — DEMO ONLY |
| UC-07 | `UC-07.2` | Thanh toán trực tuyến mô phỏng | Người mua hàng | IMPLEMENTED — DEMO ONLY |
| UC-07 | `UC-07.3` | Thanh toán lại đơn hàng | Người mua hàng | IMPLEMENTED — DEMO ONLY |
| UC-08 | `UC-08.1` | Tra cứu đơn hàng | Khách vãng lai | IMPLEMENTED |
| UC-08 | `UC-08.2` | Xem lịch sử đơn hàng | Khách hàng | IMPLEMENTED |
| UC-08 | `UC-08.3` | Xem chi tiết đơn hàng | Người mua hàng | PARTIALLY IMPLEMENTED |

### 3.2 Phạm vi dự kiến theo SRS v1.0 (13 Use Case — Sơ đồ `UC-00B`, `UC-09`, `UC-10`)

| Sơ đồ | Mã UC | Tên Use Case | Actor | Trạng thái |
| --- | --- | --- | --- | --- |
| UC-09 | `UC-09.1` | Quản lý tài khoản và phân quyền nội bộ | Quản trị viên | PLANNED |
| UC-09 | `UC-09.2` | Cấu hình tham số hệ thống | Quản trị viên | PLANNED |
| UC-09 | `UC-09.3` | Xem báo cáo và nhật ký kiểm toán | Quản trị viên | PLANNED |
| UC-09 | `UC-09.4` | Quản lý danh mục và sản phẩm | Nhân viên vận hành | PLANNED |
| UC-09 | `UC-09.5` | Quản lý bảng giá sản phẩm | Nhân viên vận hành | PLANNED |
| UC-09 | `UC-09.6` | Quản lý nội dung và khuyến mãi | Nhân viên vận hành | PLANNED |
| UC-10 | `UC-10.1` | Quản lý tồn kho và điều chuyển kho | Nhân viên kho | PLANNED |
| UC-10 | `UC-10.2` | Đóng gói và bàn giao vận chuyển | Nhân viên kho, Đơn vị vận chuyển | PLANNED |
| UC-10 | `UC-10.3` | Điều phối giao hàng và lắp đặt | Nhân viên kho | PLANNED |
| UC-10 | `UC-10.4` | Hỗ trợ xử lý đơn hàng và ngoại lệ | Nhân viên CSKH | PLANNED |
| UC-10 | `UC-10.5` | Yêu cầu hủy đơn, đổi trả và bảo hành | Khách hàng | PLANNED |
| UC-10 | `UC-10.6` | Thẩm định đổi trả và hoàn tiền | Nhân viên CSKH, Quản trị viên, Cổng thanh toán trực tuyến | PLANNED |
| UC-10 | `UC-10.7` | Đánh giá sản phẩm | Khách hàng, Nhân viên vận hành | PLANNED |

---

## 4. Đồng bộ với Sơ đồ Sequence & Activity hiện hành

| Phân hệ Use Case (`revision-02`) | Sơ đồ Sequence tương ứng | Sơ đồ Activity tương ứng |
| --- | --- | --- |
| `UC-01` (Trang chủ & điều hướng) | — *(Chưa có sơ đồ riêng)* | — *(Chưa có sơ đồ riêng)* |
| `UC-02` (Đăng ký & xác thực `UC-02.1..UC-02.5`; riêng `UC-02.6` Đăng xuất chưa có sơ đồ riêng) | `SEQ-01-register`, `SEQ-02-verify-email`, `SEQ-03-login`, `SEQ-04-forgot-reset-password` *(tham chiếu chéo `SEQ-08-merge-cart` thuộc nhóm Cart)* | `ACT-01-register-login` |
| `UC-03` (Quản lý tài khoản) | — *(Chưa có sơ đồ riêng)* | — *(Chưa có sơ đồ riêng)* |
| `UC-04` (Danh mục, tìm kiếm & chi tiết) | `SEQ-05-view-catalog`, `SEQ-06-view-pdp` | `ACT-02-search-select-product` |
| `UC-05` (Quản lý giỏ hàng) | `SEQ-07-add-to-cart`, `SEQ-08-merge-cart` | `ACT-03-manage-cart` |
| `UC-06` (Đặt hàng) | `SEQ-09-checkout-quote`, `SEQ-10-create-order` | `ACT-04-checkout`, `ACT-09-reservation-expiry` *(job nội bộ hết hạn giữ tồn)* |
| `UC-07` (Thanh toán) | `SEQ-11-cod-payment`, `SEQ-12-payment-simulator`, `SEQ-13-payment-retry` | `ACT-05-cod-payment`, `ACT-06-simulated-payment`, `ACT-07-failed-payment-retry` |
| `UC-08` (Lịch sử & tra cứu đơn hàng) | `SEQ-14-order-lookup-history` | `ACT-08-order-lookup-history` |
