# Danh Mục Actor & Use Case Mới — Mộc Gia Commerce (`revision-02`)

**Chuẩn áp dụng:** UML 2.5.1  
**Nguyên tắc phân tách:** Tách bạch phạm vi **Đã triển khai hiện hành** (`IMPLEMENTED` / `DEMO`) và phạm vi **Dự kiến theo SRS v1.0** (`PLANNED`). Tên Use Case sử dụng cấu trúc **Động từ + Đối tượng nghiệp vụ**, không chứa thuật ngữ kỹ thuật (`JWT`, `Cookie`, `API`, `Idempotency`, `SKU decoding`, `TTL`, `Controller`, `Repository`).

---

## 1. Actor Catalog (Danh mục Tác nhân mới)

### 1.1 Tác nhân chính (Primary Actors — Con người)

| Mã Actor | Tên Actor | Loại & Kế thừa | Mô tả vai trò nghiệp vụ |
| --- | --- | --- | --- |
| `ACT-SHOPPER` | **Người mua hàng** | Actor tổng quát (Abstract) | Đại diện cho mọi người dùng mua sắm trên cửa hàng trực tuyến: tra cứu sản phẩm, quản lý giỏ hàng, đặt hàng, thanh toán và xem chi tiết đơn hàng. |
| `ACT-GUEST` | **Khách vãng lai** | Chuyên biệt hóa từ `Người mua hàng` | Người mua chưa đăng nhập; có thêm các mục tiêu định danh (đăng ký, xác minh email, đăng nhập, khôi phục mật khẩu) và tra cứu đơn hàng bằng mã đơn. |
| `ACT-CUST` | **Khách hàng** | Chuyên biệt hóa từ `Người mua hàng` | Người mua đã có tài khoản và đăng nhập; có thêm mục tiêu đăng xuất, quản lý hồ sơ, sổ địa chỉ, xem lịch sử đơn hàng, và (dự kiến) hủy đơn, đổi trả, đánh giá sản phẩm. |
| `ACT-ADMIN` | **Quản trị viên** | Tác nhân nội bộ *(Dự kiến)* | Quản lý tài khoản nhân sự, phân quyền RBAC, cấu hình hệ thống và kiểm tra nhật ký kiểm toán. |
| `ACT-OPS` | **Nhân viên vận hành** | Tác nhân nội bộ *(Dự kiến)* | Quản lý danh mục sản phẩm, giá bán, nội dung, khuyến mãi và kiểm duyệt đánh giá. |
| `ACT-WH` | **Nhân viên kho** | Tác nhân nội bộ *(Dự kiến)* | Quản lý tồn kho, đóng gói, tạo vận đơn và điều phối lịch giao hàng, lắp đặt. |
| `ACT-CSKH` | **Nhân viên CSKH** | Tác nhân nội bộ *(Dự kiến)* | Hỗ trợ tra cứu đơn hàng, xử lý ngoại lệ, yêu cầu hủy/đổi trả/bảo hành và hoàn tiền. |

### 1.2 Tác nhân phụ (Secondary Actors — Hệ thống ngoài)

| Mã Actor | Tên Actor | Vai trò tương tác | Phạm vi |
| --- | --- | --- | --- |
| `ACT-EMAIL` | **Dịch vụ Email** | Tiếp nhận yêu cầu gửi email xác minh tài khoản, khôi phục mật khẩu và thông báo đơn hàng từ hệ thống. | Dự kiến *(Local chưa tích hợp SMTP)* |
| `ACT-SIM` | **Cổng thanh toán mô phỏng** | Tiếp nhận yêu cầu thanh toán trực tuyến trong môi trường demo và phản hồi kết quả giao dịch. | Hiện hành *(Demo)* |
| `ACT-PSP` | **Cổng thanh toán trực tuyến** | Cổng thanh toán thật (thẻ, ví điện tử, chuyển khoản QR) xử lý giao dịch và đối soát. | Dự kiến |
| `ACT-CARRIER` | **Đơn vị vận chuyển** | Đối tác giao nhận ngoài tiếp nhận vận đơn và cập nhật trạng thái giao hàng. | Dự kiến |

> **Lưu ý loại bỏ:** Không sử dụng `Bộ lập lịch hệ thống` (`System Scheduler`) làm Actor vì các tác vụ dọn giỏ hàng hết hạn (`CartMaintenance`) và giải phóng giữ tồn quá hạn (`OrderMaintenance`) là thành phần xử lý nội bộ của hệ thống.

---

## 2. Giải thích & Bảo vệ các quan hệ UML sử dụng

### 2.1 Quan hệ Generalization (Kế thừa)
- **Cặp quan hệ:** `Người mua hàng <|-- Khách vãng lai` và `Người mua hàng <|-- Khách hàng`.
- **Lý do sử dụng:** Cả khách vãng lai và khách hàng đã đăng nhập đều thực hiện cùng một tập nghiệp vụ mua sắm cốt lõi (tra cứu sản phẩm, quản lý giỏ hàng, đặt hàng, thanh toán). Việc đưa `Người mua hàng` làm Actor tổng quát giúp tránh nối trùng lặp hàng loạt đường Association từ cả hai Actor vào cùng Use Case, đồng thời đúng chuẩn ngữ nghĩa *Is-A* của UML 2.5.1 (tránh lỗi cho `Khách hàng` kế thừa `Khách vãng lai`).
- **Chiều mũi tên:** Đường liền nét với **đầu tam giác rỗng** hướng từ Actor con (`Khách vãng lai`, `Khách hàng`) **lên/về** Actor cha (`Người mua hàng`).

### 2.2 Quan hệ `«extend»` (Mở rộng)
Bộ sơ đồ mới chỉ sử dụng `«extend»` ở **hai vị trí có điều kiện mở rộng nghiệp vụ rõ ràng** (tránh lạm dụng cho luồng màn hình), với đầy đủ **Extension Point** và **Điều kiện kích hoạt** theo chuẩn UML 2.5.1:

1. Trong `UC-01 (Đăng ký và xác thực)`: **`Hợp nhất giỏ hàng khi đăng nhập` `..> «extend» ..>` `Đăng nhập hệ thống`**
   - **Extension Point (Điểm mở rộng):** `Sau khi xác thực đăng nhập thành công` (bên trong `Đăng nhập hệ thống`).
   - **Điều kiện kích hoạt:** `[Phiên khách vãng lai hiện tại có giỏ hàng tạm chứa ít nhất 1 sản phẩm]`. Nếu khách vãng lai không có giỏ hàng tạm hoặc giỏ hàng tạm rỗng, hành vi này không chạy.
   - **Chiều mũi tên:** Mũi tên nét đứt đi **từ** `Hợp nhất giỏ hàng khi đăng nhập` (Extension) **đến** `Đăng nhập hệ thống` (Base).
   - *Phương án đơn giản hóa (nếu PO yêu cầu tối giản):* Có thể bỏ Use Case mở rộng này khỏi sơ đồ `UC-01` và chuyển thành một bước trong **Hậu điều kiện / Luồng thay thế** của đặc tả `Đăng nhập hệ thống`. Hiện tại giữ lại vì đây là một nghiệp vụ quan trọng của `MG_CART` (`CartService.mergeGuestCart`).

2. Trong `UC-05 (Đặt hàng)`: **`Chọn địa chỉ từ sổ địa chỉ` `..> «extend» ..>` `Đặt hàng`**
   - **Extension Point (Điểm mở rộng):** `Tại bước cung cấp thông tin giao hàng` (bên trong `Đặt hàng`).
   - **Điều kiện kích hoạt:** `[Người mua hàng đã đăng nhập (Khách hàng) và chọn sử dụng địa chỉ có sẵn thay vì nhập địa chỉ mới]`. Khách vãng lai không kích hoạt điểm mở rộng này.
   - **Chiều mũi tên:** Mũi tên nét đứt đi **từ** `Chọn địa chỉ từ sổ địa chỉ` (Extension) **đến** `Đặt hàng` (Base).
   - *Phương án đơn giản hóa (nếu PO yêu cầu tối giản):* Nếu xem việc chọn địa chỉ đã lưu chỉ là một cách điền biểu mẫu giao hàng của `Khách hàng`, có thể gộp thành **Luồng thay thế** trong đặc tả Use Case `Đặt hàng` mà không cần tách Use Case riêng trên sơ đồ `UC-05`.

### 2.3 Rà soát phân quyền theo trạng thái xác thực (Actor Permission Check)
- **`Người mua hàng` (Abstract):** Chỉ gắn các Use Case mà **cả** `Khách vãng lai` và `Khách hàng` đều được phép thực hiện theo nghiệp vụ hiện hành (bao gồm Guest Checkout theo `DEC-039`): `Tra cứu sản phẩm`, `Quản lý giỏ hàng`, `Đặt hàng`, `Thanh toán đơn hàng`, `Xem chi tiết đơn hàng`.
- **`Khách vãng lai`:** Chỉ gắn thêm các Use Case dành cho người chưa đăng nhập (`Đăng ký tài khoản`, `Xác minh email tài khoản`, `Đăng nhập hệ thống`, `Yêu cầu khôi phục mật khẩu`, `Đặt lại mật khẩu`, `Tra cứu đơn hàng`). **`Khách hàng` đã đăng nhập KHÔNG kế thừa các Use Case này.**
- **`Khách hàng`:** Chỉ gắn thêm các Use Case yêu cầu đã xác thực (`Đăng xuất tài khoản`, `Quản lý tài khoản cá nhân`, `Xem lịch sử đơn hàng`, `Chọn địa chỉ từ sổ địa chỉ`, và nhóm hậu mãi/đánh giá dự kiến). **`Khách vãng lai` KHÔNG kế thừa các Use Case này.**
- **Association:** Toàn bộ đường nối giữa Actor và Use Case dùng **đường liền nét không mũi tên** (`endArrow=none`), không dùng mũi tên biểu diễn trình tự.

### 2.3 Quan hệ `«include»` (Bao hàm)
- Trong các sơ đồ chi tiết hiện hành (`UC-01`..`UC-07`), **không ép sử dụng `«include»`** vì các Use Case đã được tách ở mức mục tiêu nghiệp vụ hoàn chỉnh (goal-level) cho Actor, không tách vụn các bước xử lý nội bộ (như tính lại giá, giải mã thuộc tính, ghi nhận giao dịch) thành Use Case riêng.
- Các bước bắt buộc nội bộ (ví dụ: kiểm tra tồn kho khi đặt hàng, tính lại giá khi cập nhật giỏ) được đặc tả rõ trong **Luồng sự kiện chính** của từng Use Case thay vì vẽ chuỗi `«include»` gây hiểu nhầm thành luồng màn hình.

---

## 3. Use Case Catalog (Danh mục Use Case mới)

### 3.1 Nhóm sơ đồ hiện hành (Current Scope)

| Sơ đồ | Mã UC | Tên Use Case | Actor liên quan | Trạng thái |
| --- | --- | --- | --- | --- |
| **UC-00** | — | *Sơ đồ Tổng quan Hệ thống* (gồm các UC cấp cao: Đăng ký và xác thực tài khoản, Quản lý tài khoản cá nhân, Tra cứu sản phẩm, Quản lý giỏ hàng, Đặt hàng, Thanh toán đơn hàng, Quản lý đơn hàng + 3 nhóm UC dự kiến) | Tất cả Actor chính & phụ | Tổng quan |
| **UC-01** | `UC-01.1` | Đăng ký tài khoản | Khách vãng lai, Dịch vụ Email | Triển khai một phần *(chưa SMTP)* |
| **UC-01** | `UC-01.2` | Xác minh email tài khoản | Khách vãng lai | Đã triển khai |
| **UC-01** | `UC-01.3` | Đăng nhập hệ thống | Khách vãng lai | Đã triển khai |
| **UC-01** | `UC-01.4` | Hợp nhất giỏ hàng khi đăng nhập *(`«extend»` UC-01.3)* | Khách vãng lai *(gián tiếp qua UC-01.3)* | Đã triển khai |
| **UC-01** | `UC-01.5` | Yêu cầu khôi phục mật khẩu | Khách vãng lai, Dịch vụ Email | Triển khai một phần *(chưa SMTP)* |
| **UC-01** | `UC-01.6` | Đặt lại mật khẩu | Khách vãng lai | Đã triển khai |
| **UC-01** | `UC-01.7` | Đăng xuất tài khoản | Khách hàng | Đã triển khai |
| **UC-02** | `UC-02.1` | Xem và cập nhật hồ sơ cá nhân | Khách hàng | Đã triển khai |
| **UC-02** | `UC-02.2` | Xem danh sách địa chỉ giao hàng | Khách hàng | Đã triển khai |
| **UC-02** | `UC-02.3` | Thêm địa chỉ giao hàng | Khách hàng | Đã triển khai |
| **UC-02** | `UC-02.4` | Cập nhật địa chỉ giao hàng | Khách hàng | Đã triển khai |
| **UC-02** | `UC-02.5` | Xóa địa chỉ giao hàng | Khách hàng | Đã triển khai |
| **UC-03** | `UC-03.1` | Xem danh sách sản phẩm | Người mua hàng | Đã triển khai |
| **UC-03** | `UC-03.2` | Tìm kiếm sản phẩm | Người mua hàng | Đã triển khai |
| **UC-03** | `UC-03.3` | Lọc và sắp xếp sản phẩm | Người mua hàng | Đã triển khai |
| **UC-03** | `UC-03.4` | Xem chi tiết sản phẩm | Người mua hàng | Đã triển khai |
| **UC-03** | `UC-03.5` | Chọn phiên bản sản phẩm | Người mua hàng | Đã triển khai |
| **UC-04** | `UC-04.1` | Xem giỏ hàng | Người mua hàng | Đã triển khai |
| **UC-04** | `UC-04.2` | Thêm sản phẩm vào giỏ hàng | Người mua hàng | Đã triển khai |
| **UC-04** | `UC-04.3` | Cập nhật số lượng sản phẩm trong giỏ | Người mua hàng | Đã triển khai |
| **UC-04** | `UC-04.4` | Xóa sản phẩm khỏi giỏ hàng | Người mua hàng | Đã triển khai |
| **UC-05** | `UC-05.1` | Xem báo giá đơn hàng | Người mua hàng | Đã triển khai *(Demo)* |
| **UC-05** | `UC-05.2` | Đặt hàng | Người mua hàng | Đã triển khai *(Demo)* |
| **UC-05** | `UC-05.3` | Chọn địa chỉ từ sổ địa chỉ *(`«extend»` UC-05.2)* | Khách hàng | Đã triển khai |
| **UC-06** | `UC-06.1` | Thanh toán khi nhận hàng | Người mua hàng | Đã triển khai *(Demo)* |
| **UC-06** | `UC-06.2` | Thanh toán trực tuyến mô phỏng | Người mua hàng, Cổng thanh toán mô phỏng | Đã triển khai *(Demo)* |
| **UC-06** | `UC-06.3` | Thanh toán lại đơn hàng | Người mua hàng, Cổng thanh toán mô phỏng | Đã triển khai *(Demo)* |
| **UC-07** | `UC-07.1` | Tra cứu đơn hàng | Khách vãng lai | Đã triển khai |
| **UC-07** | `UC-07.2` | Xem lịch sử đơn hàng | Khách hàng | Đã triển khai |
| **UC-07** | `UC-07.3` | Xem chi tiết đơn hàng | Người mua hàng | Đã triển khai |

### 3.2 Nhóm sơ đồ dự kiến (Planned Scope — SRS v1.0, tách riêng)

| Sơ đồ | Mã UC | Tên Use Case | Actor liên quan | Trạng thái |
| --- | --- | --- | --- | --- |
| **UC-08** | `UC-08.1` | Quản lý tài khoản và phân quyền nội bộ | Quản trị viên | Dự kiến |
| **UC-08** | `UC-08.2` | Cấu hình tham số hệ thống | Quản trị viên | Dự kiến |
| **UC-08** | `UC-08.3` | Xem báo cáo và nhật ký kiểm toán | Quản trị viên | Dự kiến |
| **UC-08** | `UC-08.4` | Quản lý danh mục và sản phẩm | Nhân viên vận hành | Dự kiến |
| **UC-08** | `UC-08.5` | Quản lý bảng giá sản phẩm | Nhân viên vận hành | Dự kiến |
| **UC-08** | `UC-08.6` | Quản lý nội dung và khuyến mãi | Nhân viên vận hành | Dự kiến |
| **UC-09** | `UC-09.1` | Quản lý tồn kho và điều chuyển kho | Nhân viên kho | Dự kiến |
| **UC-09** | `UC-09.2` | Đóng gói và bàn giao vận chuyển | Nhân viên kho, Đơn vị vận chuyển | Dự kiến |
| **UC-09** | `UC-09.3` | Điều phối giao hàng và lắp đặt | Nhân viên kho | Dự kiến |
| **UC-09** | `UC-09.4` | Hỗ trợ xử lý đơn hàng và ngoại lệ | Nhân viên CSKH | Dự kiến |
| **UC-09** | `UC-09.5` | Yêu cầu hủy đơn, đổi trả và bảo hành | Khách hàng | Dự kiến |
| **UC-09** | `UC-09.6` | Thẩm định đổi trả và hoàn tiền | Nhân viên CSKH, Quản trị viên | Dự kiến |
| **UC-09** | `UC-09.7` | Đánh giá sản phẩm | Khách hàng, Nhân viên vận hành | Dự kiến |
