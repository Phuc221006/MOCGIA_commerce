# Báo cáo Kiểm thử Trình duyệt Độc lập & Defect Backlog (Phase 4 / Issue #4)

**Vai trò thực hiện:** Independent QA & Security Lead + Frontend Ownership Lead (Antigravity)  
**Ngày báo cáo:** 2026-12-01  
**Nhánh & Commit được kiểm tra:**
- Nhánh: `demo/1201-checkout`
- Commit baseline của Codex đã review/tích hợp: `c0fe04d7999a2b42b3bbcaec4cc2f14ffb07cb66` (`docs: record demo integration handoff`)
- Phạm vi Frontend bổ sung do Antigravity hoàn thiện (theo phân công Mở rộng quyền sở hữu Frontend `DEMO-1201-FE-OWN`): `frontend/src/lib/account-api.ts`, `frontend/src/lib/catalog-api.ts`, `frontend/src/lib/checkout.ts`, `frontend/src/components/Header.tsx`, `frontend/src/components/catalog/VariantSelector.tsx`, `frontend/src/components/cart/CartPage.tsx`, `frontend/src/app/cart/cart.css`, `frontend/src/components/checkout/{CheckoutPage,OrderDetail,OrderHistory,GuestLookup}.tsx`, `frontend/src/components/checkout/checkout.css`, `frontend/src/app/(customer)/orders/lookup/page.tsx`.
- **Tuyên bố trạng thái SRS:** `SRS v1.0` (`docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`) vẫn ở trạng thái **chờ phê duyệt**. Toàn bộ cấu hình `50.000 ₫` phí giao demo, TTL giữ tồn `15 phút`, cổng mô phỏng `SIMULATOR` là giả định demo có giới hạn, không dùng dữ liệu hay giao dịch khách hàng thật.

---

## 1. Tóm tắt kết quả thực thi (Observed Test Evidence)

### 1.1 Frontend Build & Static Lint (`task-564` / `task-570`, sau lần sửa cuối `Header.tsx`)
- **Lệnh:** `Set-Location frontend; npm.cmd run lint; $env:NEXT_PUBLIC_API_BASE_URL='http://localhost:8082'; npm.cmd run build`
- **Kết quả:** **PASS** (exit code `0`)
  - `eslint`: **0 errors, 0 warnings**
  - `next build` (Next.js 16.4.6 Turbopack + TypeScript): **PASS** (`1.47s` compile, `3.6s` TypeScript, `2.4s` static generation), biên dịch thành công **20 routes** bao gồm `/`, `/catalog`, `/products/[slug]`, `/cart`, `/checkout`, `/orders`, `/orders/[orderNumber]`, `/orders/lookup`, `/account/**`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`.

### 1.2 Playwright Chromium & Axe Core E2E (`task-332` toàn luồng UI + `task-574` xác minh lại sau bản vá cuối `Header.tsx`)
> *Lưu ý minh bạch:* Lần chạy đầy đủ 15 ảnh chụp & tất cả luồng UI (`TC-01`..`TC-15`) hoàn tất tại `task-332` (`01:44:18Z`). Sau bản vá cuối trên `Header.tsx` (`task-564`/`task-570`), kịch bản `verify_latest.cjs` (`task-574`, `02:23:16Z`) đã chạy lại trên runtime `http://localhost:3001` + `http://localhost:8082` (`local,demo`, PostgreSQL `mocgia_qa_004b`) và xác nhận **0 vi phạm Axe Core trên cả 7 route**, đồng thời pass lại `TC-12-15` và `TC-13` (tranh chấp 5 luồng đồng thời).

| Mã kiểm thử | Hạng mục | Trạng thái (`task-332`) | Bằng chứng đo được thực tế |
| --- | --- | --- | --- |
| `CAT-01-LIST-NO-LEAK` | Catalog API & danh sách công khai | **PASS** | `GET /api/v1/products?page=1&pageSize=24` trả `200`, đúng `7` sản phẩm `PUBLISHED`, **0** rò rỉ `on_hand` / `reserved` / `blocked` / `available_to_promise`. |
| `CAT-02-HEADER-DRAFT404` | Header `/cart` & ẩn sản phẩm `DRAFT` (`don-mo`) | **PARTIAL / INFO** | Header có `2` link `/cart` (desktop + mobile nav); `GET /api/v1/products/don-mo` trả **`404`**, UI `/products/don-mo` hiển thị trang `404` của Next.js (HTTP response của trang là `200` do cơ chế stream Partial Prerendering `cacheComponents` của Next.js 16). |
| `TC-01-GUEST-CART` | Giỏ hàng Guest & cô lập trình duyệt | **PASS** | Thêm `Giường Yên` từ PDP -> `/cart` -> hard reload giữ nguyên item; cookie `MG_CART` có `HttpOnly: true`, `Path=/api/v1`, không xuất hiện trong `document.cookie`; Context B ẩn danh có giỏ trống. |
| `TC-03-QTY-SECURITY-MOBILE` | Cập nhật số lượng, CSRF, chống sửa giá & Mobile Reflow | **PASS** | Stepper tăng `1 -> 2 -> 3` (`+` bị `disabled` tại `max_per_order=3`), giảm `3 -> 2`; `POST /cart/items` thiếu `X-XSRF-TOKEN` trả **`403`**; gửi kèm `{ price: 1000 }` trả **`400`**; Mobile `390×844` (`scrollWidth=390`) và `320×812` (`scrollWidth=320`) **0 tràn ngang**. |
| `TC-04-REMOVE-EMPTY` | Xóa sản phẩm & trạng thái giỏ rỗng | **PASS** | Bấm `Xóa` xóa item và hiển thị đúng trạng thái `.cart-empty` (`Giỏ hàng của bạn đang trống`). |
| `TC-05-CHECKOUT-VALIDATION` | Kiểm tra hợp lệ Checkout & chống sửa phí | **PASS** | Contact sai bị backend trả **`400`**; truyền thêm `shippingFee: 0` bị từ chối **`400`**; checkbox điều khoản mặc định **chưa chọn** (`false`), nút đặt hàng bị `disabled` khi chưa đồng ý; Mobile `390×844` & `320×812` **0 tràn ngang**. |
| `TC-08-09-10-11-SIM-FLOW` | Luồng Simulator: Tamper URL, `FAILED` → Retry → `CANCELLED` → Retry → `PAID` | **PASS** | Tạo đơn Guest `MG-E484EE2B64EE42FD9659`; sửa URL `?status=PAID&payment=success` **không** đổi trạng thái (`vẫn Chờ thanh toán`); bấm `FAILED` -> hiện cảnh báo thất bại -> `Thử thanh toán lại` -> `CANCELLED` -> `Thử thanh toán lại` -> `SUCCEEDED` -> xác nhận `Thanh toán thành công` (`PAID` / `CONFIRMED`). |
| `TC-14-15-GUEST-LOOKUP-ACL` | Tra cứu đơn Guest & chặn truy cập trái phép | **PASS** | Trên Context sạch tại `/orders/lookup`: nhập sai `guestAccessToken` bị từ chối (`Không tìm thấy đơn hàng`); nhập đúng token mở được đơn `MG-E484EE2B64EE42FD9659`; Guest gọi `GET /api/v1/orders` bị chặn **`401`**. |
| `TC-02-CART-MERGE` | Hợp nhất giỏ Guest khi đăng nhập | **PASS** | Thêm sản phẩm ở trạng thái Guest, đăng ký/xác minh/đăng nhập User A qua `/login`, mở `/cart` thấy item đã được gộp sang tài khoản. |
| `TC-07-COD-FLOW` | Luồng thanh toán COD | **PASS** | User A đặt đơn COD `MG-78DFFDD9F00E468982D5`; màn xác nhận hiển thị `Đã xác nhận`, `Chưa thanh toán (COD)`, `Chưa giao hàng`, và tổng `16.550.000 ₫`. |
| `TC-14-ORDER-HISTORY` | Lịch sử đơn hàng (`/account/orders` → `/orders`) | **PASS** | Truy cập `/account/orders` chuyển hướng `/orders` và hiển thị đơn `MG-78DFFDD9F00E468982D5` kèm trạng thái & tổng tiền. |
| `TC-12-15-IDEMPOTENCY-IDOR-SIMSIG` | Idempotency replay/conflict, Cross-user IDOR & giả chữ ký Simulator | **PASS** | User B đọc đơn của User A trả **`404`**; gửi trùng `Idempotency-Key` trả **`200`** cùng mã đơn `MG-B3CF97BA302845239364`; tái sử dụng `Idempotency-Key` đổi sang `COD` trả **`409`**; gửi `simulationToken` giả mạo tới `/demo/payments/{id}/events` trả **`403`**. |
| `TC-13-CONCURRENT-STOCK-RACE` | Tranh chấp tồn kho đồng thời | **PASS (`task-574`)** | 5 request checkout đồng thời (`qty=3` mỗi request trên `ban-an-nep`) trả chính xác **`[201, 201, 409, 409, 409]`** (`0` lỗi 500, không âm ATP, toàn bộ đơn test đã hủy trả kho sạch via `CANCELLED`). |
| **Axe Core (`wcag2a/2aa/21a/21aa`)** | Quét 7 trạng thái/màn hình chính (`/catalog`, `/products/ban-tra-may`, `/cart`, `/checkout (quote)`, `/orders/[orderNumber] (simulator)`, `/orders/lookup`, `/orders`) | **PASS — 0 violations (`task-574`)** | Đã gỡ `aria-label` không khớp chữ ghép trên `.brand` trong `Header.tsx` (`<span>MỘC GIA</span>{" "}<small>FURNITURE &amp; LIVING</small>`). Kết quả quét live trên bản build `task-570` đạt **`0` vi phạm ở tất cả 7 màn hình**. |

### 1.3 Backend Regression Suite (`task-230`, chạy trên `mocgia_recovery002` bằng JDK 21)
- **Lệnh:** `.\mvnw.cmd test` (với `MG_TEST_DB_URL` trỏ tới `localhost:55433/mocgia_recovery002`)
- **Kết quả:** **87 tests run, 0 skipped, 1 failure, 14 errors**
  - Toàn bộ Auth, Catalog, Cart, PaymentProfile, ApiExceptionHandler đều **PASS**.
  - **Nguyên nhân thất bại tập trung:** `CheckoutConcurrencyTest` thất bại ở dòng 66 (`expected on_hand=10L, but was on_hand=5L` trên `MG-NANG-BE`), khiến `ATP` của SKU test giảm về `0` (`5 - 3 - 2 = 0`) và làm dây chuyền `10` test trong `CheckoutIntegrationTest` + `4` test trong `InventoryReservationIntegrationTest` báo `409 Số lượng hiện tại chưa khả dụng`. (Ghi nhận là lỗi P1 ở test fixture/DB state `mocgia_recovery002` cần Codex kiểm tra & khôi phục).

---

## 2. Defect Backlog (Phân loại Severity, Tái hiện & Bằng chứng)

| Mã lỗi | Mức độ | Phạm vi / File | Mô tả & Cách tái hiện | Trạng thái & Chủ sở hữu |
| --- | --- | --- | --- | --- |
| **DEF-BE-01** | **P0 Critical** | Backend: `OrderService.java:58-68`, `CheckoutService.java:67`, `V5` | **Đơn COD bị quét hết hạn sau 15 phút:** Trước commit `31f331a`, `expireLocked`/`expireReservations` quét cả `CONFIRMED`. Codex đã sửa: `COD` tiêu thụ tồn (`inventory.consume`) ngay khi tạo đơn và hàm hết hạn chỉ nhắm `order_status = 'PENDING_PAYMENT' AND payment_status <> 'PAID'`. | **FIXED BY CODEX (`31f331a`)** — Đã kiểm tra trực tiếp trên source `OrderService.java:59,67` & `CheckoutService.java:67`. |
| **DEF-ENV-01** | **P0 Critical** | Runtime & Docs: `.coordination/recovery-004b/start-backend.ps1:18`, `docs/demo/DEMO_STARTUP.md` | **Helper khởi động QA chỉ bật profile `local` thay vì `local,demo`:** Khi chạy bằng `start-backend.ps1`, mọi yêu cầu tạo đơn `SIMULATOR` đều trả `400 PAYMENT_METHOD_UNAVAILABLE` (`"Thanh toán mô phỏng chưa được bật."`). | **OPEN (Doc/Script)** — Cần Codex cập nhật `SPRING_PROFILES_ACTIVE='local,demo'` trong helper/docs; đã vượt qua trong QA bằng cách truyền `local,demo` trực tiếp. |
| **DEF-FE-01** | **P0 Critical** | Frontend Integration: `frontend/src/lib/account-api.ts`, `catalog-api.ts` vs `start-frontend.ps1` | **Cross-site `localhost` vs `127.0.0.1` chặn cookie `SameSite=Lax`:** Khi mở `http://localhost:3001` và gọi `http://127.0.0.1:8082`, Chromium chặn cookie `XSRF-TOKEN`, `MG_CART`, `MG_REFRESH`, gây lỗi `403 ACCESS_DENIED` trên mọi mutation (`POST /auth/refresh`, `POST /cart/items`, `POST /checkout/quote`). | **FIXED BY ANTIGRAVITY** — Đồng bộ hostname loopback trong trình duyệt (`localhost` ↔ `127.0.0.1`), đã kiểm chứng pass trong `task-332`. |
| **DEF-FE-02** | **P0 Critical** | Frontend Cart/UX: `CartPage.tsx`, `account-api.ts`, thiếu `/orders/lookup` | Trước khi Antigravity tiếp nhận frontend: `CartPage.tsx` cho phép bấm link `/checkout` ngay cả khi `canCheckout === false`; `account-api.ts` bỏ qua thông báo tiếng Việt từ server; chưa có trang `/orders/lookup` cho khách vãng lai. | **FIXED BY ANTIGRAVITY** — Đã khóa checkout khi `!canCheckout`, bổ sung mapping lỗi & trang `/orders/lookup`, đã kiểm chứng trong `task-332`. |
| **DEF-BE-02** | **P1 High** | Backend: `CheckoutDtos.java`, `CheckoutService.java:89-91` | **Lệch schema địa chỉ `V1` vs `Checkout`:** Bảng `address` cho phép `ward` null nhưng trước đây `CheckoutService` từ chối `ward == null`. Codex đã cập nhật `CheckoutService.java:91` chấp nhận `ward == null` cho địa chỉ đã lưu. | **FIXED BY CODEX (`31f331a`)** — Đã kiểm tra trực tiếp trên source `CheckoutService.java:91`. |
| **DEF-BE-03** | **P1 High** | Backend: `CheckoutService.java:52,60` | **`guestAccessToken` sinh tất định từ `orderId` + `jwtSecret`:** Không dùng CSPRNG (`SecureRandom`) và cấp lại token khi idempotency replay (lệch mô tả cấp 1 lần trong contract). | **OPEN** — Đã báo Codex qua Hub #16. |
| **DEF-BE-04** | **P1 High** | Backend: `PaymentService.java:44,49,67,74` | **Xử lý Retry & Late Webhook:** Retry trên đơn `EXPIRED` trả `200 OK` thay vì `409`; webhook `SUCCEEDED` đến muộn sau khi `EXPIRED` trả `200 OK` im lặng không ghi `order_event` cảnh báo đối soát (`FR-PAY-12`); `FAILED`/`CANCELLED` giải phóng tồn ngay trước khi hết 15 phút dễ gây hụt hàng khi retry. | **OPEN** — Đã báo Codex qua Hub #16. |
| **DEF-BE-05** | **P1 High** | Backend Test: `CheckoutConcurrencyTest.java` & DB `mocgia_recovery002` | `CheckoutConcurrencyTest` chạy không có `@Transactional`, khiến `on_hand` của `MG-NANG-BE` trong `mocgia_recovery002` tụt từ `10` xuống `5` (`ATP=0`), làm 14 integration test chạy sau đó bị lỗi `Số lượng hiện tại chưa khả dụng`. | **OPEN** — Cần Codex kiểm tra và cô lập fixture test. |
| **DEF-A11Y-01** | **P1 High** | Frontend: `Header.tsx:41` | Axe Core từng báo lỗi `serious` (`label-content-name-mismatch`) do `.brand` ghép `MỘC GIA` + `FURNITURE & LIVING` lệch với `aria-label`. | **FIXED & VERIFIED BY ANTIGRAVITY (`task-574`)** — Đã bỏ `aria-label` dư trên `.brand` và thêm khoảng trắng giữa `<span>` và `<small>`, đạt **`0` Axe violations trên cả 7 màn hình**. |
| **DEF-UX-01** | **P2 Medium** | Frontend / Typography | Font serif `Georgia` trên Windows hiển thị dấu tiếng Việt hơi lệch ở một số tổ hợp (ví dụ `"Tóm tắt"`, `"Chi tiết"`, `"cần"`). Tồn tại từ giai đoạn prototype MG-010. | **OPEN (Known Font Debt)** — Nên thay bằng font serif hỗ trợ tiếng Việt đầy đủ (như `Noto Serif` / `Playfair Display` / `Source Serif 4`) ở phase tiếp theo. |

---

## 3. Thư viện ảnh chụp kiểm thử thực tế (`docs/demo-1201/screenshots/`)

- Phase 3 Baseline: `phase3-catalog-desktop.png`, `phase3-catalog-mobile.png`, `phase3-pdp-desktop.png`
- Phase 4 Desktop & Mobile E2E (`task-332`):
  - `phase4-catalog-desktop.png`, `phase4-pdp-desktop.png`
  - `phase4-cart-desktop.png`, `phase4-cart-mobile.png`
  - `phase4-checkout-quote.png`, `phase4-checkout-mobile.png`
  - `phase4-simulator.png`, `phase4-order-failed.png`, `phase4-order-paid.png`
  - `phase4-order-cod.png`, `phase4-orders-history.png`, `phase4-guest-lookup.png`

---

## 4. Kết luận độc lập về mức độ sẵn sàng Demo (Independent Demo Readiness Verdict)

- **Phán quyết đối với Demo lớp học 01/12/2026:** **ĐẠT CÓ ĐIỀU KIỆN (CONDITIONAL PASS — READY FOR BOUNDED CLASSROOM DEMO WITH EXPLICIT GUARDRAILS)**
  - **Những gì ĐÃ hoạt động tốt trên trình duyệt thực tế (`task-332`):** Toàn bộ luồng từ Catalog → PDP (chọn biến thể, thêm vào giỏ) → Giỏ hàng (Guest `HttpOnly`, tăng/giảm số lượng, xóa item, gộp giỏ khi đăng nhập, responsive `390px`/`320px`) → Checkout (kiểm tra lỗi, tính báo giá server phí `50.000 ₫`, chống sửa giá, điều khoản không chọn sẵn) → Thanh toán COD (`CONFIRMED`/`UNPAID`) → Thanh toán mô phỏng (`PENDING` → `FAILED` → Retry → `CANCELLED` → Retry → `SUCCEEDED`/`PAID`, chống giả mạo query URL) → Lịch sử đơn hàng (`/orders`) & Tra cứu Guest (`/orders/lookup`) đều **đã chạy thành công đầu-cuối trên Chromium** với thiết kế Quiet Luxury nhất quán.
  - **Điều kiện bắt buộc khi demo & các điểm cần hoàn tất trước khi gọi là "Hoàn chỉnh hoàn toàn":**
    1. **Điều kiện vận hành demo:** Bắt buộc khởi động backend với profile **`local,demo`** (nếu chỉ dùng `local`, luồng Thanh toán mô phỏng sẽ báo lỗi `400`) và mở trình duyệt tại **`http://localhost:3001`**.
    2. **Các lỗi P0/P1 đã vá & còn mở:** `DEF-BE-01` (hủy nhầm đơn COD), `DEF-BE-02` (nullable `ward`), `DEF-FE-01` (SameSite cookie) và `DEF-FE-02` đã được khắc phục ở code; `DEF-BE-03` (`guestToken` tất định), `DEF-BE-04` (retry trên `EXPIRED` trả `200`, late webhook không ghi audit event) và `DEF-BE-05` (fixture `mocgia_recovery002`) thuộc backlog hoàn thiện hậu demo.
    3. **Kiểm chứng bổ sung sau sửa cuối:** Đã chạy lại ngoài sandbox trên bản build mới nhất (`task-574`): xác nhận **`0` Axe violations trên 7 route**, `TC-12-15` PASS, `TC-13` 5-luồng PASS (`[201, 201, 409, 409, 409]`). Riêng `mocgia_recovery002` cần Codex khôi phục fixture nếu chạy lại `mvnw test` trên DB đó (DB `mocgia_qa_004b` theo báo cáo Codex đã đạt regression pass).
    4. **Ranh giới quản trị:** Tuyệt đối không dùng dữ liệu hay thẻ thanh toán thật; không coi bản demo này là sự phê duyệt `SRS v1.0` hay sẵn sàng triển khai Production.
