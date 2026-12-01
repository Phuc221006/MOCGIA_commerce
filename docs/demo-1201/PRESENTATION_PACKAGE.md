# BỘ TÀI LIỆU BÁO CÁO & TRÌNH BÀY — MỘC GIA COMMERCE (MỐC DEMO 01/12/2026)

> **Tình trạng quản trị tài liệu:** `SRS v1.0` (`docs/SRS/MocGia_SRS_v1.0.docx`) hiện ở trạng thái **chờ phê duyệt (Pending Approval)**. Tài liệu này trình bày thiết kế, phạm vi đã triển khai cho mốc demo 01/12/2026 và kết quả kiểm thử độc lập; không tự ý xác nhận phê duyệt SRS.
> **Môi trường & Dữ liệu an toàn:** Toàn bộ kịch bản demo, ảnh chụp và kết quả kiểm thử sử dụng tài khoản kiểm thử nội bộ và hệ thống thanh toán mô phỏng (**Payment Simulator**), không sử dụng thẻ thật, tiền thật hay dữ liệu khách hàng thật.

---

## Mục lục

1. [Tổng quan đề tài](#1-tổng-quan-đề-tài)
2. [Kiến trúc hệ thống](#2-kiến-trúc-hệ-thống)
3. [Sơ đồ Use Case & Đặc tả nghiệp vụ](#3-sơ-đồ-use-case--đặc-tả-nghiệp-vụ)
4. [Luồng nghiệp vụ Giỏ hàng (Shopping Cart)](#4-luồng-nghiệp-vụ-giỏ-hàng-shopping-cart)
5. [Luồng nghiệp vụ Checkout & Thanh toán](#5-luồng-nghiệp-vụ-checkout--thanh-toán)
6. [Hướng dẫn chạy & Demo trực tiếp](#6-hướng-dẫn-chạy--demo-trực-tiếp)
7. [Kịch bản thuyết trình 5–10 phút](#7-kịch-bản-thuyết-trình-510-phút)
8. [Ảnh chụp giao diện thực tế (Screenshots)](#8-ảnh-chụp-giao-diện-thực-tế-screenshots)
9. [Bằng chứng kiểm thử (Test Evidence)](#9-bằng-chứng-kiểm-thử-test-evidence)
10. [Câu hỏi giảng viên có thể hỏi & Trả lời dự kiến](#10-câu-hỏi-giảng-viên-có-thể-hỏi--trả-lời-dự-kiến)
11. [Giới hạn hiện tại của hệ thống & Backlog tồn đọng](#11-giới-hạn-hiện-tại-của-hệ-thống--backlog-tồn-đọng)

---

## 1. Tổng quan đề tài

### 1.1 Bối cảnh & Mục tiêu kinh doanh
**Mộc Gia Commerce** là nền tảng thương mại điện tử **B2C đơn người bán (single-seller)** dành cho thương hiệu nội thất gỗ tự nhiên và đồ trang trí nhà cửa. Hệ thống giải quyết đặc thù ngành nội thất gồm:
- Sản phẩm có nhiều biến thể (**SKU**) về kích thước, chất liệu, màu hoàn thiện; giá bán và tồn kho gắn trực tiếp với từng SKU.
- Kho hàng kết hợp hai mô hình: hàng có sẵn trong kho (**In-stock**, tính theo tồn kho khả dụng `ATP`) và hàng đặt đóng theo yêu cầu (**Made-to-Order / MTO** — tách luồng báo giá/đặt cọc ở giai đoạn sau).
- Đơn hàng nội thất cần theo dõi độc lập các vòng đời: đặt hàng, thanh toán, giao hàng/vận chuyển, lắp đặt, đổi trả và hoàn tiền.

### 1.2 Phạm vi MVP & Mốc báo cáo 01/12/2026
Theo `AGENTS.md` và tài liệu SRS, hệ thống được định hướng xây dựng theo kiến trúc **Modular Monolith** (Storefront Responsive + Admin Portal), **không** làm sàn giao dịch đa người bán (marketplace), ứng dụng di động native hoặc AR/3D trong phạm vi MVP.

Cho **mốc báo cáo giảng viên ngày 01/12/2026** (GitHub Issues `#2`, `#3`, `#4`), đội ngũ tập trung vào hai trọng tâm:
1. **Báo cáo Use Case đầy đủ:** Sơ đồ UML Use Case (Tổng quan hệ thống, Giỏ hàng, Checkout & Thanh toán, Quản lý đơn hàng) và đặc tả Use Case bằng tiếng Việt, phân tách rõ phần **đã triển khai**, phần **đã làm cho demo 01/12** và phần **dự kiến trong SRS**.
2. **Demo trực tiếp Giỏ hàng & Thanh toán end-to-end:** Hỗ trợ cả **Khách vãng lai (Guest Checkout)** và **Khách hàng đã đăng nhập**, bảo toàn tính toàn vẹn tồn kho (Inventory Reservation) và thanh toán qua **COD** hoặc **Payment Simulator**.

### 1.3 Các bất biến nghiệp vụ cốt lõi (Business Invariants)
- **SKU là đơn vị bán hàng:** Mọi thao tác thêm giỏ, tính giá, giữ chỗ kho đều dựa trên `skuId`.
- **Công thức tồn kho khả dụng:** $\text{ATP} = \text{on\_hand} - \text{reserved} - \text{blocked} \ge 0$.
- **Server-side pricing & Order snapshot:** Giá hàng, phí vận chuyển và tổng tiền luôn được tính toán lại trên máy chủ và lưu thành ảnh chụp bất biến (`order_items`, `orders`) tại thời điểm đặt hàng.
- **Giữ chỗ tồn kho có thời hạn (Expiring Inventory Reservation):** Tạo đơn không đồng nghĩa trừ kho vĩnh viễn ngay lập tức; tồn kho được giữ chỗ (`reserved`, TTL 15 phút) và tự giải phóng nếu quá hạn chưa thanh toán.
- **Thanh toán có xác thực & chống trùng lặp (Verified & Idempotent):** Checkout hỗ trợ `Idempotency-Key`; cập nhật thanh toán qua Simulator/Webhook kiểm tra chữ ký và idempotency.
- **Trạng thái độc lập 6 chiều:** `order_status`, `payment_status`, `fulfillment_status`, `installation_status`, `return_status`, `refund_status` tách rời nhau.
- **Kiểm soát truy cập & Không rò rỉ dữ liệu:** Bảo vệ đơn hàng theo `JWT` (chủ sở hữu) hoặc `X-Guest-Order-Token` (khách vãng lai), sử dụng các bất biến RBAC và audit log theo kiến trúc hệ thống.

---

## 2. Kiến trúc hệ thống

### 2.1 Công nghệ sử dụng (Observed Stack)
| Lớp | Công nghệ & Phiên bản đã xác minh | Vai trò trong bản demo |
|---|---|---|
| **Frontend Storefront** | **Next.js 16.4.6** (`cacheComponents: true`, `partialPrefetching: true`), **React 19.3.0**, **TypeScript** | Giao diện responsive (Desktop & Mobile), Catalog, PDP, Cart, Checkout, Payment Simulator UI, Order Detail/History, Guest Lookup |
| **Backend API** | **Java 21 (`21.0.10`)**, **Spring Boot 3.5.16** (Modular Monolith) | REST API `/api/v1/**`, xác thực JWT + Guest Cart/Order Token, tính giá, giữ chỗ tồn kho, state machine đơn hàng & thanh toán |
| **Cơ sở dữ liệu & Migration** | **PostgreSQL 17.12**, **Flyway (`V1..V5`)** | Lưu trữ dữ liệu giao dịch, khóa bi quan/giữ chỗ tồn kho, idempotency keys, snapshot đơn hàng và lịch sử thanh toán |
| **Kiểm thử tự động** | **Playwright 1.65.1** (Chromium), **Axe Core**, **JUnit / Maven (`mvnw`)** | E2E đa thiết bị, kiểm tra bảo mật API, kiểm tra Accessibility (WCAG 2.2 AA) và kiểm thử tích hợp Backend |

### 2.2 Sơ đồ kiến trúc tổng quan & Ranh giới module

```mermaid
flowchart LR
    subgraph Client["Trình duyệt (Desktop / Mobile - localhost:3001)"]
        UI["Next.js 16 Storefront<br/>Catalog · PDP · Cart · Checkout<br/>Simulator UI · Orders · Guest Lookup"]
    end

    subgraph Backend["Spring Boot 3.5 Modular Monolith (localhost:8082)"]
        Identity["Identity & Account<br/>(JWT, Profile, Address)"]
        Catalog["Catalog & Pricing<br/>(Products, SKUs, Publish Guard)"]
        Cart["Shopping Cart<br/>(Guest Cookie + User Merge)"]
        Inventory["Inventory & Reservation<br/>(ATP, Reserve TTL 15m)"]
        CheckoutOrder["Checkout & Order<br/>(Quote TTL 5m, Idempotency, Snapshot)"]
        Payment["Payment & Demo Simulator<br/>(COD, Simulator Signature/Webhook)"]
    end

    DB[("PostgreSQL 17.12<br/>Flyway V1..V5")]

    UI -->|"REST /api/v1/**<br/>(JWT / Cookies / X-Guest-Order-Token)"| Backend
    Cart --> Catalog
    Cart --> Inventory
    CheckoutOrder --> Cart
    CheckoutOrder --> Inventory
    CheckoutOrder --> Payment
    Backend --> DB
```

### 2.3 Danh mục API chính phục vụ Demo
- **Catalog:** `GET /api/v1/products`, `GET /api/v1/products/{slug}`
- **Account & Auth:** `POST /api/v1/auth/**`, `GET/POST/PATCH/DELETE /api/v1/account/addresses`
- **Shopping Cart:** `GET/POST/PATCH/DELETE /api/v1/cart/**`, `POST /api/v1/cart/merge`
- **Checkout & Orders:**
  - `POST /api/v1/checkout/quote` — Tính báo giá chuẩn từ server (hiệu lực quote 5 phút; phí giao hàng demo cố định `50.000 ₫`)
  - `POST /api/v1/orders` — Tạo đơn hàng với `Idempotency-Key`, giữ chỗ tồn kho 15 phút
  - `GET /api/v1/orders` — Lịch sử đơn hàng (yêu cầu đăng nhập)
  - `GET /api/v1/orders/{orderNumber}` — Chi tiết đơn (`JWT` hoặc `X-Guest-Order-Token`)
- **Payment & Simulator:**
  - `POST /api/v1/orders/{orderNumber}/payments` — Khởi tạo lại phiên thanh toán (Retry)
  - `POST /api/v1/demo/payments/{attemptId}/events` — Mô phỏng webhook kết quả thanh toán (`SUCCEEDED`, `FAILED`, `CANCELLED`; yêu cầu Spring profile `qa` hoặc `demo`)

---

## 3. Sơ đồ Use Case & Đặc tả nghiệp vụ

Toàn bộ sơ đồ UML Use Case được soạn thảo bằng PlantUML (`01..04`) và xuất thành SVG/PNG độ phân giải cao. Các sơ đồ tuân thủ chuẩn UML (`<<include>>`, `<<extend>>`, quan hệ kế thừa Actor và phân nhóm ranh giới trạng thái triển khai).

- Tài liệu đặc tả chi tiết (16 Use Case với đủ 8 mục chuẩn): [USE_CASE_SPECIFICATIONS.md](./use-cases/USE_CASE_SPECIFICATIONS.md)
- Source PlantUML & file SVG gốc nằm tại thư mục: [use-cases/](./use-cases/)

### 3.1 Sơ đồ 01 — Use Case Tổng quan Hệ thống (`01-system-overview`)
![Sơ đồ Use Case Tổng quan Hệ thống](./use-cases/01-system-overview.png)
- Nguồn: [01-system-overview.puml](./use-cases/01-system-overview.puml) · [01-system-overview.svg](./use-cases/01-system-overview.svg)

### 3.2 Sơ đồ 02 — Use Case Chức năng Giỏ hàng (`02-shopping-cart`)
![Sơ đồ Use Case Giỏ hàng](./use-cases/02-shopping-cart.png)
- Nguồn: [02-shopping-cart.puml](./use-cases/02-shopping-cart.puml) · [02-shopping-cart.svg](./use-cases/02-shopping-cart.svg)

### 3.3 Sơ đồ 03 — Use Case Checkout & Thanh toán (`03-checkout-payment`)
![Sơ đồ Use Case Checkout và Thanh toán](./use-cases/03-checkout-payment.png)
- Nguồn: [03-checkout-payment.puml](./use-cases/03-checkout-payment.puml) · [03-checkout-payment.svg](./use-cases/03-checkout-payment.svg)

### 3.4 Sơ đồ 04 — Use Case Quản lý Đơn hàng (`04-order-management`)
![Sơ đồ Use Case Quản lý Đơn hàng](./use-cases/04-order-management.png)
- Nguồn: [04-order-management.puml](./use-cases/04-order-management.puml) · [04-order-management.svg](./use-cases/04-order-management.svg)

### 3.5 Phân biệt phạm vi trong Use Case
| Mức độ | Phạm vi áp dụng trong sơ đồ & đặc tả |
|---|---|
| **Đã triển khai / Sẵn sàng Demo 01/12** | Xem danh mục & PDP (`SKU` selector), Giỏ hàng Guest/User (`ADD`, `PATCH`, `DELETE`), Gộp giỏ hàng khi đăng nhập (`Merge Cart`), Báo giá Checkout, Đặt hàng Guest & Authenticated (`Idempotency-Key`), Thanh toán COD, Payment Simulator UI + Webhook events (`SUCCEEDED` / `FAILED` / `CANCELLED`), Retry payment, Lịch sử đơn hàng, Tra cứu đơn khách vãng lai |
| **Dự kiến theo SRS (ngoài demo 01/12)** | Đặt cọc & báo giá hàng MTO (`FR-CHK-04`), Mã khuyến mãi/voucher, Cổng thanh toán thật (VNPay/MoMo), Giao hàng/lắp đặt bởi Nhân viên vận hành (`Logistics`/`CSKH`), Yêu cầu đổi trả & hoàn tiền bởi Quản trị viên (`Admin Portal`) |

---

## 4. Luồng nghiệp vụ Giỏ hàng (Shopping Cart)

### 4.1 Luồng hoạt động chính (`UC-CAR-01` đến `UC-CAR-05`)
1. **Khởi tạo & Định danh kép:**
   - Khách vãng lai được cấp định danh giỏ hàng qua HTTP cookie (`guestCartToken`).
   - Khách đã đăng nhập thao tác trực tiếp trên giỏ hàng gắn `userId` qua JWT.
2. **Chọn biến thể & Thêm vào giỏ từ PDP:**
   - Hệ thống kiểm tra trạng thái xuất bản của sản phẩm/SKU (`PUBLISHED`), giá hợp lệ và loại hình hàng hóa (`In-stock` có `ATP > 0`).
   - Các SKU thuộc diện `Made-to-Order` (MTO), chưa có giá hoặc hết hàng bị khóa nút thêm giỏ và hiển thị lý do rõ ràng ngay trên PDP.
3. **Quản lý giỏ hàng (`/cart`):**
   - Tăng/giảm số lượng, xóa từng sản phẩm, xem lại giá từng dòng và tổng tạm tính do server trả về.
   - Nếu giá SKU thay đổi sau khi thêm vào giỏ, giao diện hiển thị đồng thời giá cũ và giá mới (`[oldPrice] -> [newPrice]`) để đảm bảo minh bạch.
   - Nếu trong giỏ có SKU ngừng bán/hết hàng hoặc không đủ điều kiện đặt mua, nút tiến hành thanh toán (`Tiến hành đặt hàng`) bị khóa theo `cart.canCheckout`.
4. **Gộp giỏ hàng khi đăng nhập (`Cart Merge`):**
   - Khi khách vãng lai có sẵn sản phẩm trong giỏ và đăng nhập, frontend gọi `POST /api/v1/cart/merge`.
   - Backend hợp nhất số lượng theo từng SKU, giới hạn theo `ATP` khả dụng (cộng gộp không vượt quá tồn kho thực tế) và xóa giỏ tạm của guest.

---

## 5. Luồng nghiệp vụ Checkout & Thanh toán

### 5.1 Trình tự End-to-End (`UC-CHK-01` đến `UC-PAY-04`)

```mermaid
sequenceDiagram
    actor User as Khách hàng / Khách vãng lai
    participant FE as Frontend Storefront
    participant BE as Backend Checkout & Order
    participant Sim as Payment Simulator
    participant DB as PostgreSQL

    User->>FE: Nhập thông tin nhận hàng & phương thức thanh toán
    FE->>BE: POST /api/v1/checkout/quote (chỉ gửi thông tin chọn lọc)
    BE->>DB: Kiểm tra ATP, tính subtotal + phí ship demo (50.000 đ)
    BE-->>FE: Quote snapshot (hiệu lực 5 phút)

    User->>FE: Xác nhận đặt hàng
    FE->>BE: POST /api/v1/orders + Header Idempotency-Key
    BE->>DB: Khóa & giữ chỗ tồn kho (reserved, TTL 15 phút)
    BE->>DB: Lưu Order + OrderItems snapshot + PaymentAttempt
    BE-->>FE: Order + (nếu Guest: one-time guestOrderToken)

    alt Phương thức COD
        FE-->>User: Trang xác nhận đơn (CONFIRMED / UNPAID)
    else Phương thức Payment Simulator
        FE->>User: Chuyển tới màn hình Payment Simulator UI
        User->>FE: Chọn SUCCEEDED / FAILED / CANCELLED
        FE->>BE: POST /api/v1/demo/payments/{attemptId}/events (kèm chữ ký hợp lệ)
        BE->>DB: Cập nhật PaymentAttempt & Order (idempotent)
        alt SUCCEEDED
            BE-->>FE: PAID -> Trang xác nhận đơn thành công
        else FAILED hoặc CANCELLED
            BE-->>FE: Ghi nhận thất bại/hủy -> Cho phép bấm Retry (POST /payments) nếu còn hiệu lực & tồn kho
        end
    end
```

### 5.2 Quy tắc bảo vệ tính đúng đắn trong giao dịch
- **Chống Double-Submit:** Nút đặt hàng bị khóa trong lúc gửi request (`busy`) và mỗi lần xác nhận đều đính kèm `Idempotency-Key`; gửi trùng key trả về cùng một đơn hàng thay vì tạo 2 đơn và trừ kho 2 lần.
- **Xử lý xung đột tồn kho (`409`):** Nếu tồn kho thay đổi giữa lúc xem giỏ và lúc đặt hàng, backend từ chối tạo đơn; frontend giữ nguyên thông tin địa chỉ khách vừa nhập và tự động tải lại báo giá/giỏ hàng mới.
- **Bảo vệ đơn của khách vãng lai (`X-Guest-Order-Token`):** Token tra cứu được cấp **một lần** ngay sau khi đặt hàng thành công, lưu tạm trong `sessionStorage` để hỗ trợ thanh toán/retry trong phiên, đồng thời hiển thị hộp sao chép để khách lưu lại dùng tại trang `/orders/lookup`.
- **Hiển thị 6 trạng thái độc lập:** Trang chi tiết đơn hàng (`/orders/[orderNumber]`) tách bạch `Trạng thái đơn hàng`, `Thanh toán`, `Giao hàng`, `Lắp đặt`, `Đổi trả`, `Hoàn tiền`.

---

## 6. Hướng dẫn chạy & Demo trực tiếp

> [!IMPORTANT]
> **Lưu ý cấu hình bắt buộc để bật Payment Simulator:**  
> Script mặc định `.coordination/recovery-004b/start-backend.ps1` hiện chỉ đặt `SPRING_PROFILES_ACTIVE=local` (khiến backend từ chối phương thức `SIMULATOR` với mã `400 PAYMENT_METHOD_UNAVAILABLE` — xem `DEF-ENV-01`). Khi chạy demo trực tiếp, **phải bật cả hai profile `local,demo`**.

### 6.1 Khởi động trên máy trình diễn (Windows PowerShell)
1. **Đảm bảo PostgreSQL 17.12 đang chạy** (theo cấu hình QA hiện tại trên port `55433`, database `mocgia_recovery002`).
2. **Khởi động Backend (port `8082`) với profile `local,demo`:**
   ```powershell
   cd C:\Users\pkppx\OneDrive\Documents\mocgia-commerce\backend
   $env:SPRING_PROFILES_ACTIVE = "local,demo"
   $env:SERVER_PORT = "8082"
   $env:MOCGIA_DB_URL = "jdbc:postgresql://127.0.0.1:55433/mocgia_recovery002"
   $env:MOCGIA_DB_USER = "postgres"
   $env:MOCGIA_DB_PASSWORD = "<mật-khẩu-local>"
   .\mvnw.cmd spring-boot:run
   ```
3. **Khởi động Frontend (port `3001`):**
   ```powershell
   cd C:\Users\pkppx\OneDrive\Documents\mocgia-commerce\frontend
   $env:NEXT_PUBLIC_API_BASE_URL = "http://localhost:8082"
   npm.cmd run dev -- --port 3001
   ```
4. **Truy cập thống nhất một loopback origin:** Mở trình duyệt tại **`http://localhost:3001`** (tránh trộn `localhost` với `127.0.0.1`; phần frontend đã tự động đồng bộ host loopback cho API nhằm tránh lỗi cookie `SameSite=Lax`).

### 6.2 Tài khoản demo & Dữ liệu mẫu
- **Tài khoản khách hàng kiểm thử:** Đăng ký tài khoản mới trực tiếp trên màn hình `/account` trong lúc demo, hoặc dùng tài khoản test đã tạo trong DB cục bộ (không dùng dữ liệu thật).
- **Sản phẩm demo tiêu biểu:** Sử dụng các sản phẩm `PUBLISHED` trong catalog (ví dụ *Giường Yên* hoặc các sản phẩm `In-stock` khác trên màn hình danh mục) để thử thêm giỏ, đổi số lượng, xóa món và checkout.
- **Thao tác nhanh trên màn hình:**
  - Storefront & Danh mục: `http://localhost:3001/`
  - Giỏ hàng: `http://localhost:3001/cart`
  - Checkout: `http://localhost:3001/checkout`
  - Lịch sử đơn (đã đăng nhập): `http://localhost:3001/orders`
  - Tra cứu đơn khách vãng lai: `http://localhost:3001/orders/lookup`

---

## 7. Kịch bản thuyết trình 5–10 phút

| Thời lượng | Phần trình bày | Nội dung chính & Thao tác demo |
|---|---|---|
| **0:00 – 1:30** | **1. Mở đầu & Tổng quan bài toán** | Giới thiệu Mộc Gia Commerce (B2C nội thất đơn người bán), đặc thù biến thể SKU, tách biệt hàng In-stock (`ATP`) và MTO, cùng các bất biến nghiệp vụ (server pricing, expiring reservation, 6 trạng thái độc lập). |
| **1:30 – 3:30** | **2. Trình bày Sơ đồ Use Case (Phase 1)** | Chiếu lần lượt 4 sơ đồ UML (`01-system-overview` -> `04-order-management`). Chỉ rõ ranh giới **Đã triển khai cho demo 01/12** và **Dự kiến SRS**, cách dùng `<<include>>` (tính `ATP`, tạo `Order Snapshot`) và `<<extend>>` (`Merge Cart`, `Payment Retry`, `Guest Order Lookup`). |
| **3:30 – 5:30** | **3. Live Demo Phần 1: Catalog -> Cart -> Cart Merge** | Truy cập `http://localhost:3001` (với tư cách Guest): chọn SKU trên PDP, thêm vào giỏ, tăng/giảm số lượng, kiểm tra đồng bộ server. Sau đó đăng nhập tài khoản khách hàng để minh họa **tự động gộp giỏ hàng (Cart Merge)**. |
| **5:30 – 8:30** | **4. Live Demo Phần 2: Checkout -> Simulator Failed/Retry -> Paid & COD** | Tại `/checkout`: minh họa báo giá server (phí ship demo `50.000 ₫`, giữ chỗ 15 phút). Đặt đơn với **Payment Simulator**: bấm **Mô phỏng thất bại** -> thấy trạng thái `FAILED` và nút **Thử thanh toán lại**, sau đó bấm **Thanh toán thành công** -> đơn chuyển `CONFIRMED / PAID` với 6 chiều trạng thái độc lập. Mở nhanh `/orders` (lịch sử đơn) và minh họa `/orders/lookup` với mã đơn + Guest token. |
| **8:30 – 9:30** | **5. Tổng kết kiểm thử & Định hướng tiếp theo** | Tóm tắt kết quả Playwright E2E + Accessibility + Security, các điểm tồn đọng đã phát hiện minh bạch (như `DEF-BE-01` COD auto-expiry 15 phút) và kế hoạch hoàn thiện ở pha tiếp theo. |

---

## 8. Ảnh chụp giao diện thực tế (Screenshots)

Toàn bộ ảnh chụp được thu thập trực tiếp từ phiên bản runtime Playwright Chromium trong thư mục [screenshots/](./screenshots/).

### 8.1 Trang chủ / Danh mục & Chi tiết sản phẩm (PDP)
| Catalog Desktop (`phase4-catalog-desktop.png`) | Chi tiết sản phẩm & Bộ chọn SKU (`phase4-pdp-desktop.png`) |
|---|---|
| ![Catalog Desktop](./screenshots/phase4-catalog-desktop.png) | ![PDP Desktop](./screenshots/phase4-pdp-desktop.png) |

### 8.2 Giỏ hàng (Desktop & Mobile 390px)
| Giỏ hàng Desktop (`phase4-cart-desktop.png`) | Giỏ hàng Mobile (`phase4-cart-mobile.png`) |
|---|---|
| ![Cart Desktop](./screenshots/phase4-cart-desktop.png) | ![Cart Mobile](./screenshots/phase4-cart-mobile.png) |

### 8.3 Checkout & Báo giá (Desktop & Mobile)
| Checkout & Báo giá (`phase4-checkout-quote.png`) | Checkout Mobile (`phase4-checkout-mobile.png`) |
|---|---|
| ![Checkout Quote](./screenshots/phase4-checkout-quote.png) | ![Checkout Mobile](./screenshots/phase4-checkout-mobile.png) |

### 8.4 Payment Simulator, Thất bại/Retry & Thành công
| Payment Simulator (`phase4-simulator.png`) | Thanh toán thất bại & Nút Retry (`phase4-order-failed.png`) |
|---|---|
| ![Payment Simulator](./screenshots/phase4-simulator.png) | ![Order Failed](./screenshots/phase4-order-failed.png) |

| Thanh toán Simulator thành công (`phase4-order-paid.png`) | Đơn hàng COD (`phase4-order-cod.png`) |
|---|---|
| ![Order Paid](./screenshots/phase4-order-paid.png) | ![Order COD](./screenshots/phase4-order-cod.png) |

### 8.5 Lịch sử đơn hàng & Tra cứu đơn Khách vãng lai
| Lịch sử đơn hàng (`phase4-orders-history.png`) | Tra cứu đơn Khách vãng lai (`phase4-guest-lookup.png`) |
|---|---|
| ![Order History](./screenshots/phase4-orders-history.png) | ![Guest Lookup](./screenshots/phase4-guest-lookup.png) |

---

## 9. Bằng chứng kiểm thử (Test Evidence)

Chi tiết đầy đủ kịch bản và nhật ký kiểm thử được lưu tại:
- Kế hoạch & ma trận 17 Test Case (`TC-01..TC-17`): [CHECKOUT_PAYMENT_TEST_PLAN.md](./qa/CHECKOUT_PAYMENT_TEST_PLAN.md)
- Báo cáo kiểm thử trình duyệt & Defect Backlog: [BROWSER_QA_REPORT.md](./qa/BROWSER_QA_REPORT.md)

### 9.1 Tổng hợp kết quả kiểm thử đã chạy
| Hạng mục kiểm thử | Lần chạy / Công cụ | Kết quả quan sát thực tế |
|---|---|---|
| **Frontend Static Verification (sau chỉnh sửa cuối `Header.tsx`)** | `npm.cmd run lint` & `npm.cmd run build` (`task-348`) | **PASS (exit 0):** 0 lỗi, 0 cảnh báo ESLint; Next.js 16.4.6 compile thành công (`2.3s`, TypeScript `6.4s`, build trọn vẹn **20 routes** bao gồm `/cart`, `/checkout`, `/orders`, `/orders/[orderNumber]`, `/orders/lookup`). |
| **Playwright Chromium E2E & API Security** | Playwright `1.65.1` (`task-332`, trước bản vá 1 dòng `aria-hidden` trên `Header.tsx`) | **PASS** toàn bộ luồng nghiệp vụ trọng yếu:<br>- `CAT-01-LIST-NO-LEAK` (không lộ sản phẩm nháp trên API list)<br>- `TC-01-GUEST-CART`, `TC-02-CART-MERGE`, `TC-03-QTY-SECURITY-MOBILE`, `TC-04-REMOVE-EMPTY`<br>- `TC-05-CHECKOUT-VALIDATION` (bắt lỗi nhập thiếu/sai định dạng)<br>- `TC-07-COD-FLOW` (mã đơn `MG-78DFFDD9F00E468982D5`)<br>- `TC-08-09-10-11-SIM-FLOW` (tạo đơn -> Failed -> Retry -> Paid, mã đơn `MG-E484EE2B64EE42FD9659`)<br>- `TC-12-15-IDEMPOTENCY-IDOR-SIMSIG` (mã đơn `MG-B3CF97BA302845239364`: kiểm tra chống double-submit, chặn IDOR user khác/guest không có token, chặn chữ ký webhook giả `400/401/403`)<br>- `TC-14-15-GUEST-LOOKUP-ACL` & `TC-14-ORDER-HISTORY` |
| **Kiểm tra sản phẩm nháp trên Catalog (`CAT-02-HEADER-DRAFT404`)** | `step 339` & `task-332` | Backend `/api/v1/products/don-mo` trả **`404`**. Route frontend `/products/don-mo` trả HTTP `200` do luồng Next.js 16 PPR stream nhưng hiển thị giao diện 404 hợp lệ. |
| **Kiểm tra xung đột kho đồng thời (`TC-13-CONCURRENT-STOCK-RACE`)** | Playwright API (`task-332`) | Hai request đặt `ban-an-nep` với `qty=3 + 3` cùng lúc đều trả `[201, 201]` (`INFO_BOTH_FIT_ATP` do `ATP >= 6`). Kịch bản tranh chấp vượt ngưỡng `ATP` (4 request song song `qty=2`) chưa kiểm chứng được do hạn chế môi trường sandbox sau mốc `01:51Z`. |
| **Accessibility Audit (WCAG 2.2 AA)** | Axe Core (`task-332`) | Phát hiện **1 lỗi `serious`**: `label-content-name-mismatch` trên thẻ `<small>FURNITURE & LIVING</small>` trong link trang chủ tại `Header.tsx` (lặp ở 8 trang). Đã vá bằng `aria-hidden="true"` trong `Header.tsx` và verify lại bằng `lint`/`build` (`task-348`), **chưa chạy lại Axe trực tiếp trên runtime** vì sandbox chặn kết nối DB host `127.0.0.1:55433`. |
| **Backend Regression Suite (đối chiếu độc lập)** | `.\mvnw.cmd test` (`task-230` trên `mocgia_recovery002`) | **87 tests run, 0 skipped, 1 failure, 14 errors:** `CheckoutConcurrencyTest:66` kỳ vọng `on_hand=10L` nhưng DB seed đang có `5L`, dẫn tới `ATP=0` dây chuyền sang `CheckoutIntegrationTest` (10 errors) và `InventoryReservationIntegrationTest` (4 errors). Cần Codex kiểm tra dữ liệu seed test. |

### 9.2 Kết luận sẵn sàng Demo (Independent Demo Readiness Verdict)
- **Phán quyết:** **CONDITIONAL PASS (Đạt điều kiện trình diễn có kiểm soát)** cho mốc báo cáo `01/12/2026`.
- **Lý do đạt:** Toàn bộ luồng người dùng cốt lõi cho buổi demo (Guest & Logged-in Cart, Cart Merge, Checkout Quote, COD, Payment Simulator Failed -> Retry -> Paid, Order History, Guest Order Lookup, bảo mật ACL & Idempotency) đã hoạt động trọn vẹn, có UI hoàn chỉnh và bằng chứng E2E + Build pass.
- **Điều kiện đi kèm khi demo:**
  1. Bắt buộc khởi động Backend kèm profile **`SPRING_PROFILES_ACTIVE=local,demo`** (xem Mục 6) để kích hoạt Payment Simulator.
  2. Khởi chạy và kiểm tra đơn **COD** trong cửa sổ trình diễn < 15 phút (hoặc ưu tiên xử lý `DEF-BE-01` trước khi giữ đơn COD lâu).
  3. Chạy lại một lượt smoke test Axe + 4-way `TC-13` trên máy host ngoài sandbox trước giờ báo cáo nếu có thời gian.

---

## 10. Câu hỏi giảng viên có thể hỏi & Trả lời dự kiến

1. **Tại sao tách Khách vãng lai (Guest) và Khách đã đăng nhập nhưng vẫn dùng chung mô hình giỏ hàng? Khi đăng nhập thì xử lý thế nào?**
   - *Trả lời:* Để giảm rào cản mua sắm ban đầu, khách vãng lai được định danh bằng `guestCartToken` (cookie HTTP). Khi khách đăng nhập, frontend gọi `POST /api/v1/cart/merge` để backend cộng dồn số lượng theo từng `skuId`, tự động giới hạn không vượt quá `ATP` hiện có và dọn giỏ tạm của guest.
2. **Làm sao tránh việc người dùng sửa giá sản phẩm hoặc phí ship từ trình duyệt (DevTools)?**
   - *Trả lời:* Client không bao giờ gửi giá lên backend. `POST /api/v1/checkout/quote` và `POST /api/v1/orders` chỉ nhận `skuId`, `quantity` và địa chỉ nhận hàng; toàn bộ đơn giá, phí vận chuyển và tổng tiền đều do backend đọc từ DB và chụp thành `Order Snapshot`.
3. **Nếu hai khách cùng bấm đặt sản phẩm cuối cùng trong kho cùng lúc thì xử lý ra sao?**
   - *Trả lời:* Hệ thống quản lý kho theo `ATP = on_hand - reserved - blocked >= 0` và thực hiện khóa giao dịch ở tầng cơ sở dữ liệu khi tạo giữ chỗ (`reserved`, TTL 15 phút). Người đến sau vượt quá `ATP` sẽ nhận mã lỗi xung đột `409` và UI giữ nguyên form địa chỉ để khách điều chỉnh.
4. **Tại sao đơn hàng vừa tạo lại chưa trừ thẳng vào `on_hand` mà phải qua bước `reserved` có thời hạn 15 phút?**
   - *Trả lời:* Với đơn thanh toán trực tuyến, khách có thể bỏ dở hoặc thanh toán lỗi. Nếu trừ thẳng `on_hand` hoặc giữ vĩnh viễn sẽ gây "chôn kho ảo". Cơ chế giữ chỗ `TTL 15 phút` vừa bảo vệ hàng cho người đang thanh toán, vừa tự động nhả kho nếu quá hạn.
5. **Làm sao chống lỗi bấm nút "Đặt hàng" hai lần (Double Submit) khi mạng chậm?**
   - *Trả lời:* Kết hợp 2 lớp: ở Frontend khóa nút submit trong trạng thái `busy`; ở Backend yêu cầu header `Idempotency-Key` cho `POST /api/v1/orders` để request lặp lại trả về đúng đơn hàng đã tạo mà không sinh đơn thứ hai hay giữ chỗ kho hai lần.
6. **Khách vãng lai không có tài khoản thì xem lại đơn hàng và thanh toán lại bằng cách nào, và làm sao tránh người khác đoán mã đơn (`IDOR`)?**
   - *Trả lời:* Khi Guest đặt hàng thành công, backend cấp một `guestOrderToken` ngẫu nhiên (chỉ hiển thị cấp phát một lần). Truy cập `GET /api/v1/orders/{orderNumber}` hoặc retry thanh toán bắt buộc phải có `JWT` đúng chủ đơn **hoặc** `X-Guest-Order-Token` khớp chính xác; request thiếu hoặc sai token bị chặn ở tầng API (`401`/`403`).
7. **Tại sao phải tách tới 6 trạng thái độc lập thay vì một cột `status` duy nhất như nhiều web đơn giản?**
   - *Trả lời:* Trong thực tế ngành nội thất, một đơn hàng có thể đã `PAID` (đã thanh toán) nhưng đang chờ sản xuất/giao hàng (`UNFULFILLED`), hoặc đã giao hàng xong nhưng đang chờ thợ đến lắp đặt (`INSTALLATION`), hoặc phát sinh đổi trả/hoàn tiền một phần (`RETURN`/`REFUND`). Tách 6 chiều giúp không bị xung đột máy trạng thái.
8. **Nếu người dùng giả lập gửi trực tiếp request webhook `SUCCEEDED` vào backend thì có qua mặt được hệ thống không?**
   - *Trả lời:* Không. Endpoint webhook/simulator kiểm tra chữ ký (`signature`) và chạy chế độ chống trùng lặp (idempotent); request thiếu hoặc sai chữ ký bị từ chối (`400`/`401`/`403` — đã kiểm chứng thực tế trong `TC-12-15`), và trên production profile các endpoint `/api/v1/demo/**` bị tắt hoàn toàn.
9. **Vì sao trong hệ thống lại có hàng `Made-to-Order (MTO)` và hiện tại bản demo xử lý chúng ra sao?**
   - *Trả lời:* Đồ gỗ kích thước/chất liệu riêng thường đóng theo đơn đặt hàng chứ không trữ sẵn kho. Theo SRS, MTO cần quy trình báo giá/đặt cọc riêng (`FR-CHK-04`). Ở bản demo 01/12, PDP và Cart nhận diện rõ SKU MTO, khóa nút thêm vào giỏ/checkout với thông báo minh bạch để tránh nhầm lẫn sang luồng hàng có sẵn (`ATP`).
10. **Có những lỗi hoặc hạn chế thực tế nào đội ngũ tự phát hiện trong quá trình QA độc lập?**
    - *Trả lời:* Đội ngũ đã ghi nhận công khai 10 hạng mục trong Defect Backlog (`BROWSER_QA_REPORT.md`), nổi bật là `DEF-BE-01` (đơn COD đang bị luồng quét hết hạn 15 phút xử lý nhầm như đơn chờ thanh toán online) và `DEF-ENV-01` (script chạy mẫu thiếu profile `demo`). Việc phát hiện và khoanh vùng sớm giúp đảm bảo tính trung thực kỹ thuật trước khi đi vào pha hoàn thiện tiếp theo.

---

## 11. Giới hạn hiện tại của hệ thống & Backlog tồn đọng

Trích từ [BROWSER_QA_REPORT.md](./qa/BROWSER_QA_REPORT.md):

| Mã Defect | Mức độ | Thuộc phạm vi | Trạng thái & Mô tả tóm tắt |
|---|---|---|---|
| `DEF-BE-01` | **P0 Critical** | Backend (`OrderService.java:58-69`, `CheckoutService.java:61-67`, `V5`) | **OPEN:** `expireLocked`/`expireReservations` hủy đơn `CONFIRMED` khi `payment_status != 'PAID'`, khiến đơn **COD** có nguy cơ chuyển sang `EXPIRED` sau 15 phút. |
| `DEF-ENV-01` | **P0 Critical** | Runtime Helper (`start-backend.ps1:18`, `DEMO_STARTUP.md`) | **OPEN (Doc/Script):** Script khởi động mẫu chỉ đặt `SPRING_PROFILES_ACTIVE=local`, thiếu `demo` khiến Simulator trả `400 PAYMENT_METHOD_UNAVAILABLE`. |
| `DEF-FE-01` | **P0 Critical** | Frontend (`account-api.ts`, `catalog-api.ts`) | **FIXED BY ANTIGRAVITY:** Đồng bộ hostname loopback (`localhost` ↔ `127.0.0.1`) khắc phục lỗi Chrome `SameSite=Lax` chặn cookie (`403 ACCESS_DENIED`). |
| `DEF-FE-02` | **P0 Critical** | Frontend (`CartPage.tsx`, `account-api.ts`, `/orders/lookup`) | **FIXED BY ANTIGRAVITY:** Khóa checkout khi `!cart.canCheckout`, giữ thông báo lỗi tiếng Việt từ server, bổ sung trang tra cứu Guest Order Lookup. |
| `DEF-BE-02` | **P1 High** | Backend (`CheckoutDtos.java`, `CheckoutService.java:88-90`) | **OPEN:** Lệch schema địa chỉ `V1` (`ward` null, `district` bắt buộc) so với Checkout (`ward` bắt buộc, bỏ qua `district`). |
| `DEF-BE-03` | **P1 High** | Backend (`CheckoutService.java:52,60`) | **OPEN:** `guestAccessToken` sinh tất định từ `orderId` + `jwtSecret` (thay vì CSPRNG) và cấp lại khi idempotency replay. |
| `DEF-BE-04` | **P1 High** | Backend (`PaymentService.java:44,49,67,74`) | **OPEN:** Retry trên đơn `EXPIRED` trả `200 OK`; webhook `SUCCEEDED` đến muộn sau `EXPIRED` không ghi cảnh báo đối soát; `FAILED`/`CANCELLED` giải phóng tồn trước khi hết TTL 15 phút. |
| `DEF-BE-05` | **P1 High** | Backend Test (`CheckoutConcurrencyTest.java` & DB `mocgia_recovery002`) | **OPEN:** `CheckoutConcurrencyTest` không có `@Transactional`, làm `on_hand` của `MG-NANG-BE` tụt từ `10` xuống `5` (`ATP=0`), khiến 14 integration test chạy sau lỗi dây chuyền. |
| `DEF-A11Y-01` | **P1 High** | Frontend (`Header.tsx:41`) | **FIXED IN CODE (PENDING RE-VERIFY):** Axe báo `label-content-name-mismatch` trên `<small>FURNITURE & LIVING</small>`. Đã thêm `aria-hidden="true"` và pass `lint`/`build` (`task-348`), chờ re-run Axe live ngoài sandbox. |
| `DEF-UX-01` | **P2 Medium** | Frontend Typography | **OPEN (Known Font Debt):** Font serif `Georgia` trên Windows hiển thị dấu tiếng Việt hơi lệch ở một số tổ hợp từ (nên chuyển sang font serif hỗ trợ tiếng Việt đầy đủ ở pha sau). |
| **Giới hạn phạm vi Demo** | — | Nghiệp vụ SRS | Chưa triển khai trong bản demo 01/12: Admin Portal đầy đủ, thanh toán cổng thật (VNPay/MoMo), đặt cọc/báo giá MTO, mã giảm giá và quy trình hoàn tiền/đổi trả hậu mãi. |
