# Mộc Gia Commerce — Phase 2 UI/UX Design Review & Specification (Demo 1201)

**Vai trò:** UI/UX Lead (Review Lead)  
**Ngày:** 2026-12-01  
**Trạng thái:** DESIGN REVIEW HOÀN TẤT — CHỜ CODEX TRIỂN KHAI  
**Nguồn tham chiếu:**
- Design System: [PREMIUM_DESIGN_SYSTEM.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/PREMIUM_DESIGN_SYSTEM.md)
- Chuẩn bị Cart & Checkout: [CART_CHECKOUT_UI_PREPARATION.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/CART_CHECKOUT_UI_PREPARATION.md)
- Đặc tả Cart MG-015: [MG015_CART_UI_DESIGN.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/MG015_CART_UI_DESIGN.md)
- Hợp đồng API Demo 1201: [DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/api/DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md)
- Code frontend hiện tại: `Header.tsx`, `products/[slug]/page.tsx`, `VariantSelector.tsx`, `CartPage.tsx`, `AccountPage.tsx`, `globals.css`, `commerce.css`, `cart.css`, `cart-api.ts`, `account-api.ts`

---

## 1. Ngôn ngữ thiết kế & Ràng buộc trực quan (Mộc Gia Quiet Luxury / Japandi Editorial)

Toàn bộ 8 màn hình/luồng phải tuân thủ thống nhất hệ thống thiết kế **"Khoảng lặng có hình"**:

| Token / Quy tắc | Giá trị chuẩn | Mục đích & Kiểm tra tương phản (WCAG 2.2 AA) |
|---|---|---|
| `color-paper` | `#FBF9F4` | Nền trang chính, khoảng thở biên |
| `color-ivory` | `#F5F1E9` | Khung tóm tắt đơn hàng, panel thông tin, card trạng thái |
| `color-sand` | `#E7DFD2` | Nền ảnh sản phẩm khi đang tải / placeholder |
| `color-ink` | `#262921` | Văn bản chính, nút CTA chính (`#FFFFFF` trên `#262921` ≈ 14.7:1) |
| `color-walnut` | `#6B4E3B` | Eyebrow, đường viền thông báo giá, điểm nhấn editorial (≈ 7.26:1 trên `#FBF9F4`) |
| `color-muted` | `#615D54` | Văn bản phụ, nhãn mô tả (≈ 6.2:1 trên `#FBF9F4`, ≈ 5.8:1 trên `#F5F1E9`) |
| `color-line` | `#D6CFC3` | Đường kẻ mảnh 1px ngăn cách dòng sản phẩm / mục form (không làm viền duy nhất của input) |
| `color-focus` | `#A66635` | Focus ring `3px solid #A66635`, `outline-offset: 3px..4px` (>= 3:1 UI contrast) |
| `color-alert` | `#9C4733` | Lỗi, cảnh báo hết hàng, thanh toán thất bại (≈ 5.97:1 trên `#FBF9F4`; cặp nền `#FCE8E6` với chữ `#9C4733` / `#A12828` luôn kèm chữ + biểu tượng) |
| `color-success` | `#3B6B4E` | Xác nhận thành công, `PAID` (≈ 5.9:1 trên `#FBF9F4`; cặp nền `#E5F3E9` với chữ `#22543D` / `#3B6B4E`) |
| Typography | `Georgia, 'Times New Roman', serif` (H1–H3) · `Arial, 'Segoe UI', sans-serif` (Body/UI) | Bắt buộc hiển thị đầy đủ dấu tiếng Việt; giá tiền dùng `font-variant-numeric: tabular-nums` |
| Kích thước & Cảm ứng | Touch target tối thiểu `44×44px` · Input mobile `>= 16px` | Ngăn iOS tự zoom khi focus input; nút/link thao tác không bị dính sát ở `320px` |
| Nguyên tắc đạo đức UI | **Zero Dark Patterns** | **Không** đồng hồ đếm ngược nhấp nháy, **không** banner khan hiếm giả tạo ("Chỉ còn 1 phút!"), **không** tick sẵn điều khoản, **không** ẩn phí vận chuyển |

---

## 2. Bảng tổng hợp các phát hiện UI/UX hiện tại trong Codebase

| ID | Mức độ | File & Dòng | Mô tả vấn đề hiện tại | Yêu cầu sửa cụ thể cho Codex |
|---|---|---|---|---|
| **UX-01** | **P0** | [Header.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/Header.tsx#L43-L45) | Header (`.header-actions`) và `#mobile-nav` hoàn toàn **không có liên kết/biểu tượng Giỏ hàng (`/cart`)** và huy hiệu số lượng; người dùng không có điểm vào trực tiếp tới giỏ hàng trên mọi trang. | Thêm liên kết `Giỏ hàng` (`/cart`) với số lượng item (`cart.totalItems`) luôn hiển thị trong `.header-actions` trên cả desktop và mobile (tối thiểu `44×44px`), đồng bộ cập nhật khi thêm/sửa/xóa giỏ hàng; bổ sung vào `#mobile-nav` và thêm lối vào `Tra cứu đơn hàng` (`/orders/lookup`). |
| **UX-02** | **P0** | [products/[slug]/page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/app/products/[slug]/page.tsx#L28-L29) | Nút `"Thêm vào giỏ hàng"` bị khóa cứng `disabled` kèm chữ `"Tính năng đặt mua đang được chuẩn bị."` dù `addCartItem()` đã có trong `cart-api.ts`. Dòng 29 vẫn ghi thông báo chờ dịch vụ báo giá. | Tạo client component `AddToCartControl` tích hợp `addCartItem(sku.id, quantity)`: kích hoạt khi `sku` hợp lệ và có thể mua (`AVAILABLE`, `LOW_STOCK`, `MADE_TO_ORDER`), vô hiệu hóa kèm lý do rõ ràng khi chưa chọn SKU / `OUT_OF_STOCK` / `DISCONTINUED` / `PRICE_UNAVAILABLE`; thêm bộ chọn số lượng tối giản, trạng thái loading `"Đang thêm…"`, live region `role="status"` + liên kết `"Xem giỏ hàng"` khi thành công, và cập nhật hint phí giao hàng demo minh bạch. |
| **UX-03** | **P0** | [CartPage.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/cart/CartPage.tsx#L82) | Nút `"Tiếp tục đặt hàng"` bị khóa cứng `disabled` kèm `"Chức năng đặt hàng đang được chuẩn bị."`, bỏ qua cờ `cart.canCheckout`. | Kích hoạt điều hướng tới `/checkout` khi `cart.canCheckout === true && !busy`. Khi `cart.canCheckout === false`, vô hiệu hóa nút kèm khung giải thích ngay dưới nút (liệt kê lý do như có sản phẩm tạm hết hàng/chưa có giá). |
| **UX-04** | **P0** | [AccountPage.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/account/AccountPage.tsx#L32,L73) | Tab `Đơn hàng` (`/account/orders`) chỉ render placeholder `"Tính năng theo dõi đơn hàng đang được chuẩn bị."`, không gọi `GET /api/v1/orders`. | Thay placeholder bằng danh sách đơn hàng phân trang từ `GET /api/v1/orders`, hỗ trợ skeleton loading, empty state, lỗi + thử lại, phân tách badge `orderStatus` & `paymentStatus`, và trang chi tiết `/account/orders/[orderNumber]`. |
| **UX-05** | **P0** | `frontend/src/app/` (Thiếu route) | Chưa có các màn hình Checkout (`/checkout`), Payment Processing / Hosted Simulator, Payment Result & Order Confirmation (`/orders/[orderNumber]`), và Guest Order Lookup (`/orders/lookup`). | Triển khai đầy đủ các route & luồng theo đặc tả Mục 3 (Màn hình 2..8) dưới đây, bám sát `DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md`. |
| **UX-06** | **P1** | [VariantSelector.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/catalog/VariantSelector.tsx#L8-L17) | (1) `useState` khởi tạo từ `selected?.optionValueIds` chỉ chạy lúc mount nên bị lệch khi điều hướng lịch sử trình duyệt.<br>(2) Chọn tổ hợp không tồn tại dẫn tới `?sku=unavailable` và các nút khác bị `disabled` gây bế tắc vì không thể bỏ chọn.<br>(3) Thiếu `aria-live` thông báo đổi SKU/giá. | Đồng bộ `choices` theo `selected` (hoặc `key={selected?.id}`), cho phép chọn sang biến thể khả dụng gần nhất thay vì khóa chết tổ hợp, hiển thị thông báo rõ khi chuyển sang tổ hợp không có sẵn, và thêm `aria-live="polite"` đọc tên phiên bản + giá mới. |
| **UX-07** | **P1** | [CartPage.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/cart/CartPage.tsx#L49-L54,L70,L73-L79) | (1) Xóa 1 item luôn ép focus về `<h1>` thay vì item kế tiếp.<br>(2) `busy` khóa toàn bộ stepper của mọi item khác.<br>(3) Ảnh `<img src={item.imageUrl} alt="" />` thiếu `width`/`height` và `onError` fallback.<br>(4) Thông báo đổi giá chưa hiện rõ giá cũ → giá mới trong notice box như MG-015. | Chỉ chuyển focus về `<h1>` khi giỏ trống sau khi xóa, ngược lại chuyển focus về dòng item kế tiếp (hoặc trước đó). Chỉ khóa item đang xử lý (`busy === item.id`), nhưng vô hiệu hóa nút `"Tiếp tục đặt hàng"` khi có bất kỳ mutation nào đang chạy. Thêm `onError` fallback cho ảnh sản phẩm. Hiển thị hộp thông báo đổi giá nền `#F5F1E9`, viền `#6B4E3B` nêu rõ `[Giá cũ] → [Giá mới]`. |
| **UX-08** | **P1** | [cart.css](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/app/cart/cart.css#L1,L3) | (1) Dùng màu `#853b2c` trên `#f5ece6` chưa đồng bộ token `#9C4733` / `#FCE8E6` & `#6B4E3B` / `#F5F1E9`.<br>(2) `.cart-remove` thiếu `min-width: 44px` nên vùng bấm chữ `"Xóa"` hẹp hơn 44px.<br>(3) Ở `320px`, thumbnail `80px` hơi chật cho hàng stepper + Xóa.<br>(4) Nền `cart-total` dùng `15px` thiếu độ phân tách so với các dòng `13px`. | Chuẩn hóa semantic token màu (`#9C4733`, `#3B6B4E`, `#6B4E3B`); thêm `min-width: 44px; padding: 0 8px` cho `.cart-remove`; thu thumbnail xuống `72×72px` ở `@media (max-width: 360px)`; nâng `.cart-total` lên `16px–18px` rõ ràng. |
| **UX-09** | **P1** | [AccountPage.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/account/AccountPage.tsx#L75) vs API Contract | `AccountPage` yêu cầu `district` bắt buộc và `ward` tùy chọn, trong khi `POST /api/v1/checkout/quote` nhận `address: { line1, ward, province }` (không có `district`). | Ở Checkout, form nhập địa chỉ mới dùng đúng 3 trường địa chỉ của hợp đồng (`line1`, `ward`, `province`); khi chọn địa chỉ đã lưu (`addressId`), hiển thị đầy đủ chuỗi địa chỉ sẵn có từ `/account/addresses` mà không ép user nhập lại `district`. |
| **UX-10** | **P2** | [globals.css](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/app/globals.css#L3,L6) · [commerce.css](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/app/commerce.css#L1) · [CartPage.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/cart/CartPage.tsx#L62) · [AccountPage.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/account/AccountPage.tsx#L57,L69,L71) | (1) Link `.header-actions a` và `.pdp-info summary` (`30px`) chưa đạt chiều cao cảm ứng `44px`.<br>(2) `.header-account` bị ẩn ở `<=650px` (chỉ còn trong menu).<br>(3) Loading trên Cart & Account chỉ là text đơn giản chưa có skeleton `#F5F1E9`.<br>(4) `AccountPage` overview thiếu shortcut tới `/account/orders`; xóa địa chỉ dùng `window.confirm`. | Nâng chiều cao click của link header & `<summary>` lên `>= 44px`; bổ sung skeleton loading `#F5F1E9` giảm layout shift (CLS); thêm shortcut `Đơn hàng của tôi` ở `/account`; cân nhắc thay `window.confirm` bằng xác nhận inline (non-blocking). |

---

## 3. Đặc tả chi tiết 8 Màn hình & Luồng (Giao cho Codex triển khai)

### Màn hình 1: Shopping Cart (`/cart` + Điểm vào Header & PDP)

- **Luồng người dùng**:
  1. Từ Header (mọi trang): Bấm `Giỏ hàng (N)` -> đi tới `/cart`.
  2. Từ PDP (`/products/[slug]`): Chọn biến thể (`VariantSelector`) -> Chọn số lượng -> Bấm `Thêm vào giỏ hàng` -> Gọi `POST /api/v1/cart/items` -> Hiện thông báo inline thành công + nút `"Xem giỏ hàng"` (và cập nhật badge trên Header).
  3. Tại `/cart`: Xem danh sách sản phẩm -> Tăng/giảm số lượng hoặc Xóa -> Kiểm tra cảnh báo giá/tồn kho (nếu có) -> Bấm `"Tiếp tục đặt hàng"` -> Điều hướng tới `/checkout`.
  4. *Lưu ý phạm vi Demo 1201*: **Không hiển thị ô nhập mã giảm giá (voucher) giả** khi backend demo chưa hỗ trợ API áp mã; chỉ hiển thị dòng `Giảm giá` nếu server trả `discounts !== "0"`, hoặc giữ ghi chú trung thực nếu không áp dụng.

- **Wireframe ASCII (Desktop 1440px & Mobile 390/320px)**:
```text
Desktop 1440px (Lưới 12 cột: 8 trái / 4 phải):
+------------------------------------------------------------------------------+
| Header: MỘC GIA   | Bộ sưu tập  Không gian  Câu chuyện | Tài khoản | Giỏ (2) |
+------------------------------------------------------------------------------+
| Trang chủ / Giỏ hàng                                                         |
| MỘC GIA / GIỎ HÀNG                                                           |
| Giỏ hàng (2 sản phẩm)                                                        |
+---------------------------------------------------+--------------------------+
| [Notice #F5F1E9, viền trái #6B4E3B]               | Tóm tắt giỏ hàng (#F5F1E9|
| Giá của Bàn trà Chubu đã đổi từ 12.5M -> 11.9M ₫  | Tạm tính:    20.400.000₫ |
| ------------------------------------------------- | Vận chuyển:   50.000 ₫*  |
| [120x120] Bàn trà tròn Chubu         11.900.000 ₫ | (*Phí giao hàng demo     |
|           Gỗ óc chó / Size M         ~~12.500.000~~|  xác nhận ở bước sau)   |
|           SKU: MG-CHB-01 · Có sẵn                 | ------------------------ |
|           [ - | 1 | + ]   Xóa   Thành tiền: 11.9M | Tổng tạm tính: 20.400M ₫ |
| ------------------------------------------------- | [  TIẾP TỤC ĐẶT HÀNG  ]  |
| [120x120] Ghế thư giãn Mộc            8.500.000 ₫ | Tiếp tục khám phá ->     |
+---------------------------------------------------+--------------------------+

Mobile 390px / 320px (1 cột):
+------------------------------------+
| MỘC GIA         [Giỏ (2)] [Menu ☰] |
+------------------------------------+
| Giỏ hàng (2)                       |
| [Notice đổi giá / lỗi nếu có]      |
| ---------------------------------- |
| [72x72] Bàn trà tròn Chubu         |
|         Gỗ óc chó / Size M         |
|         11.900.000 ₫ ~~12.500.000~~|
|         [ - | 1 | + ]      [ Xóa ] |
|         Thành tiền: 11.900.000 ₫   |
| ---------------------------------- |
| Tóm tắt giỏ hàng (#F5F1E9)         |
| Tạm tính:              20.400.000₫ |
| Vận chuyển:     Tính ở bước sau    |
| Tổng tạm tính:         20.400.000₫ |
| [      TIẾP TỤC ĐẶT HÀNG (52px)   ]|
+------------------------------------+
```

- **Copy tiếng Việt chuẩn mực**:
  - H1: `Giỏ hàng` · Empty H2: `Giỏ hàng của bạn đang trống.` · Empty CTA: `Khám phá bộ sưu tập`
  - Notice đổi giá: `Giá của [Tên sản phẩm] đã thay đổi từ [Giá cũ] thành [Giá mới] theo cập nhật mới nhất.`
  - Item hết hàng: badge `[Tạm hết hàng]` (viền/chữ `#9C4733`), dòng giải thích bên dưới CTA bị khóa: `Có sản phẩm chưa khả dụng trong giỏ. Vui lòng xóa sản phẩm này để tiếp tục đặt hàng.`
  - PDP nút mua: `Thêm vào giỏ hàng` / khi đang gửi: `Đang thêm vào giỏ…` / khi thành công: `Đã thêm vào giỏ hàng.` + link `Xem giỏ hàng` / khi hết hàng: `Tạm hết hàng`.
- **Trạng thái bắt buộc**: `loading` (skeleton `#F5F1E9`), `empty`, `busy` (mờ nhẹ dòng đang sửa + `aria-live="polite"` `"Đang cập nhật giỏ hàng…"`), `price_changed`, `unavailable/out_of_stock`, `error` (hộp `.cart-alert` + nút `"Thử lại"` giữ nguyên trạng thái trước đó).
- **A11y & Responsive**: Stepper `44×44px`, nút `Xóa` `min-width: 44px; min-height: 44px`, focus sau khi xóa chuyển sang dòng kế tiếp (hoặc `<h1>` nếu giỏ trống). Không tràn ngang tại `320px` và `200%` zoom.

---

### Màn hình 2: Checkout (`/checkout`) — Bố cục tổng thể, Guest vs Signed-in & Xử lý `409`

- **Luồng người dùng**:
  1. Kiểm tra giỏ hàng hiện tại (`getCart()`). Nếu giỏ trống hoặc `canCheckout === false` -> hiện trạng thái không thể thanh toán kèm link quay lại `/cart` (không cho ở lại form trống).
  2. **Guest vs Authenticated (`Q-02`)**:
     - Cho phép **Guest Checkout** trực tiếp mà không ép buộc đăng ký/đăng nhập.
     - Nếu chưa đăng nhập: hiển thị thanh gọn ở đầu form (`#F5F1E9`): `"Bạn đã có tài khoản Mộc Gia?"` + link `"Đăng nhập để dùng sổ địa chỉ"` (`/login?next=/checkout` — sau đăng nhập giữ nguyên giỏ sau `/cart/merge`).
     - Nếu đã đăng nhập: hiển thị nhãn `"Đặt hàng với tài khoản: [Họ tên] ([Email])"` và sổ địa chỉ đã lưu.
  3. Chống double-submit & Quoting:
     - Gọi `POST /api/v1/checkout/quote` khi user hoàn tất thông tin giao hàng (hoặc khi chọn địa chỉ mặc định / bấm `"Cập nhật báo giá & Tiếp tục"` / tự động revalidate khi thay đổi địa chỉ/liên hệ hợp lệ) để lấy `quoteId`, `subtotal`, `shippingFee` (`50.000 ₫`), `total`, `expiresAt`, `shippingLabel`.
     - Sinh `Idempotency-Key` (UUID v4) cho mỗi lần chủ động bấm `"Đặt hàng"` (`POST /api/v1/orders`). Khi đang gửi: vô hiệu hóa nút submit, giữ nguyên `Idempotency-Key` nếu mạng lỗi để retry an toàn; chỉ tạo key mới khi payload/quote thay đổi.
  4. Xử lý **Stale Quote / Price Change / Stock Conflict (`409`)**:
     - Nếu `POST /api/v1/checkout/quote` hoặc `POST /api/v1/orders` trả `409`:
       - **Giữ nguyên toàn bộ text đã nhập** (`fullName`, `phone`, `email`, `line1`, `ward`, `province`, ghi chú).
       - Hiển thị alert `#FCE8E6` viền `#9C4733` (`role="alert"`, tự focus vào alert): `"Thông tin giá, tình trạng hàng hoặc báo giá vừa thay đổi. Vui lòng kiểm tra lại tóm tắt đơn hàng trước khi xác nhận."`
       - Tự động tải lại giỏ/quote mới (nếu còn hàng) hoặc gắn link `"Kiểm tra giỏ hàng"` nếu sản phẩm vừa hết hàng.

- **Wireframe ASCII (`/checkout`)**:
```text
Desktop 1440px (8 cột Form trái / 4 cột Tóm tắt phải sticky):
+------------------------------------------------------------------------------+
| Header tối giản Checkout:  MỘC GIA        Quay lại giỏ hàng (/cart)          |
+------------------------------------------------------------------------------+
| Trang chủ / Giỏ hàng / Thanh toán                                            |
| H1: Thanh toán đơn hàng                                                      |
| [Tiến trình] 1. Giao hàng  ·  2. Phương thức thanh toán  ·  3. Xác nhận     |
+---------------------------------------------------+--------------------------+
| [Bar Guest nếu chưa đăng nhập]                    | Tóm tắt đơn hàng (#F5F1E9|
| Đã có tài khoản? Đăng nhập để dùng địa chỉ ->    | [x1] Bàn trà Chubu 11.9M |
|                                                   | [x1] Ghế thư giãn   8.5M |
| == 1. THÔNG TIN LIÊN HỆ & GIAO HÀNG ============  | ------------------------ |
| (Form màn hình 3 - Chọn địa chỉ hoặc Nhập mới)    | Tạm tính:    20.400.000₫ |
| [x] Ghi chú giao hàng nội thất cồng kềnh (Tùy ch.)| Phí giao hàng demo:      |
|                                                   |                 50.000 ₫ |
| == 2. PHƯƠNG THỨC THANH TOÁN ===================  | ------------------------ |
| (Form màn hình 4 - COD vs SIMULATOR)              | Tổng thanh toán:         |
|                                                   |              20.450.000₫ |
| == 3. ĐIỀU KHOẢN & XÁC NHẬN ====================  | Hiệu lực báo giá:        |
| [ ] Tôi đồng ý với Điều khoản & Chính sách...     | Đã xác thực từ máy chủ   |
| [         HOÀN TẤT ĐẶT HÀNG (54px)          ]     |                          |
+---------------------------------------------------+--------------------------+

Mobile 390px / 320px (1 cột):
+------------------------------------+
| MỘC GIA          <- Giỏ hàng       |
+------------------------------------+
| H1: Thanh toán đơn hàng            |
| [Accordion Tóm tắt đơn hàng:       |
|  2 sản phẩm · Tổng 20.450.000 ₫ v] |
| (Mở sẵn hoặc mở tại phần xác nhận) |
| ---------------------------------- |
| 1. Thông tin liên hệ & giao hàng   |
| ...                                |
| 2. Phương thức thanh toán          |
| ...                                |
| 3. Tóm tắt chi tiết (mở sẵn)       |
| [ ] Điều khoản (chưa chọn sẵn)     |
| [     HOÀN TẤT ĐẶT HÀNG (54px)   ] |
+------------------------------------+
```

- **A11y & Responsive**: Không dùng sticky bottom che form trên mobile; ở 390/320px đặt `<details>` tóm tắt gọn (ghi rõ tổng tiền hiện tại ở `<summary>`) phía trên form và hiển thị bảng tóm tắt đầy đủ ngay phía trên nút `"Hoàn tất đặt hàng"`. Mọi input mobile `font-size >= 16px`.

---

### Màn hình 3: Shipping Information (Phần Giao hàng trong `/checkout`)

- **Thành phần & Dữ liệu**:
  - **Nếu đã đăng nhập (`GET /account/addresses`)**:
    - `<fieldset><legend>Chọn địa chỉ nhận hàng</legend>` liệt kê các địa chỉ đã lưu (card chọn radio target >= 44px, có badge `Mặc định`), hiển thị: `recipientName`, `phone`, chuỗi `[line1, line2, ward, district, province].filter(Boolean).join(", ")`.
    - Lựa chọn cuối: `"Giao đến địa chỉ khác"` -> bung form nhập địa chỉ mới.
    - Xác nhận gửi `addressId` (cùng thông tin liên hệ `fullName`, `phone`, `email` lấy từ tài khoản hoặc ô nhập nếu tài khoản thiếu `phone`).
  - **Nếu là Guest (hoặc chọn `"Giao đến địa chỉ khác"`)**:
    - Các trường **bắt buộc** khớp hợp đồng `POST /api/v1/checkout/quote`:
      1. `Họ và tên người nhận *` (`fullName`, `autoComplete="name"`)
      2. `Số điện thoại *` (`phone`, `type="tel"`, `inputMode="tel"`, `autoComplete="tel"`)
      3. `Email nhận thông báo đơn hàng *` (`email`, `type="email"`, `autoComplete="email"`)
      4. `Địa chỉ chi tiết (Số nhà, tên đường) *` (`line1`, `autoComplete="address-line1"`)
      5. `Phường / Xã *` (`ward`)
      6. `Tỉnh / Thành phố *` (`province`, `autoComplete="address-level1"`)
  - **Ghi chú giao hàng nội thất cồng kềnh (`FR-CHK-03`) — Bắt buộc vs Provisional Demo**:
    - Tách một khối phụ có tiêu đề: `"Thông tin hỗ trợ vận chuyển nội thất (Tùy chọn — Ghi chú demo)"`.
    - Gồm các trường **không bắt buộc (Optional / Provisional Demo)** giúp mô phỏng chuẩn bài toán nội thất lớn:
      - `Vị trí giao hàng`: Radio/Select (`Nhà mặt đất / Tầng trệt`, `Chung cư / Nhà cao tầng có thang máy`, `Tầng lầu đi thang bộ`)
      - `Số tầng (nếu đi thang bộ)`: Input số/text ngắn (`tầng`)
      - `Ghi chú lối vào / hành lang / khung giờ liên hệ`: Textarea 2 dòng (placeholder: `"Ví dụ: Cửa rộng 90cm, liên hệ trước 30 phút khi giao"`)
    - **Minh bạch hợp đồng**: Ghi chú nhỏ bên dưới (`#615D54`, 13px): *"Lưu ý bản demo: Phí vận chuyển áp dụng cố định là Phí giao hàng demo 50.000 ₫; thông tin tầng/thang máy hiện dùng để hỗ trợ tư vấn giao nhận và không làm thay đổi mức phí mô phỏng."* (Nếu backend chưa nhận field `deliveryNote`, frontend giữ state hiển thị ở bước Xác nhận để nhất quán UX mà không làm fail schema `quote`).
  - **Hiển thị Phí giao hàng**:
    - Card phương thức vận chuyển read-only/selected mặc định:
      - Tiêu đề: `Phí giao hàng demo` (khớp `quote.shippingLabel`)
      - Giá: `50.000 ₫` (hoặc `"Đang tính từ thông tin giao hàng..."` trước khi quote hoàn tất)
      - Giải thích: `"Mức phí cố định dùng cho phiên bản mô phỏng đặt hàng Demo 1201."`

- **Trạng thái validation & error**:
  - Kiểm tra khi blur hoặc submit; lỗi gắn trực tiếp dưới từng trường với `aria-describedby` và `aria-invalid="true"`, viền `#9C4733`.
  - Lỗi từ API (`field_errors`) map trực tiếp về từng input theo key (`fullName`, `phone`, `email`, `line1`, `ward`, `province`), kèm hộp tóm tắt lỗi đầu form và focus vào trường lỗi đầu tiên.

---

### Màn hình 4: Payment Selection (Chọn phương thức thanh toán trong `/checkout`)

- **Bố cục & Thành phần**:
  - Sử dụng `<fieldset><legend>Phương thức thanh toán</legend>` với 2 lựa chọn radio rõ ràng (mỗi hàng cao tối thiểu `64px`, padding `16px`, viền `#D6CFC3`, khi chọn viền `2px solid #262921` + nền `#F5F1E9`):
    1. **`COD` — Thanh toán khi nhận hàng (COD)**
       - Mô tả: `"Thanh toán trực tiếp bằng tiền mặt hoặc chuyển khoản cho nhân viên giao nhận khi kiểm tra và nhận hàng."`
       - Kết quả dự kiến: Đơn hàng được xác nhận ngay (`CONFIRMED` / `UNPAID`).
    2. **`SIMULATOR` — Thanh toán trực tuyến (Cổng mô phỏng Demo)**
       - Nhãn phụ: `MÔ PHỎNG DEMO` (badge nền `#F5F1E9`, viền `#6B4E3B`, chữ `#6B4E3B`).
       - Microcopy minh bạch: `"Bạn sẽ được chuyển sang trang cổng thanh toán mô phỏng của Mộc Gia để thử nghiệm trạng thái Thành công / Thất bại / Hủy. Hệ thống KHÔNG thu thập số thẻ ngân hàng, mã CVV hay dữ liệu tài chính thật."`
- **Checkbox Điều khoản (`FR-CHK-09`)**:
  - **Tuyệt đối không chọn sẵn** (`defaultChecked={false}`).
  - Nhãn rõ ràng (vùng bấm >= `44px`): `"Tôi đã kiểm tra kỹ thông tin sản phẩm, địa chỉ nhận hàng và đồng ý với Điều khoản đặt hàng & Chính sách bảo mật của Mộc Gia (phiên bản demo)."`
  - Nếu chưa tích khi bấm `"Hoàn tất đặt hàng"`: hiển thị lỗi `#9C4733` ngay sát checkbox: `"Vui lòng xác nhận đồng ý điều khoản trước khi đặt hàng."` và đưa focus vào checkbox.
- **Nhãn nút CTA chính**:
  - Khi chọn `COD`: `"Xác nhận đặt hàng (COD)"`
  - Khi chọn `SIMULATOR`: `"Đặt hàng & Chuyển đến thanh toán mô phỏng"`

---

### Màn hình 5: Payment Processing & Hosted Demo Simulator

- **Trạng thái xử lý chuyển tiếp (Khi bấm nút đặt hàng)**:
  - Nút CTA chuyển sang `disabled`, text `"Đang tạo đơn hàng…"` (kèm icon/spinner tĩnh nhẹ, tôn trọng `prefers-reduced-motion`).
  - Mọi input ở màn Checkout chuyển `readOnly`/`disabled` trong lúc in-flight để tránh sửa dữ liệu khi request đang chạy.
  - Nếu `COD`: server trả `201` -> chuyển thẳng tới Màn hình 7 (`/orders/[orderNumber]`).
  - Nếu `SIMULATOR`: server trả `201` (`PENDING_PAYMENT` / `PENDING`, kèm `reservationExpiresAt` và `guestAccessToken?`) -> lưu `guestAccessToken` (nếu có) vào `sessionStorage` theo `orderNumber` -> gọi `POST /api/v1/orders/{orderNumber}/payments` (với `Idempotency-Key`) để lấy `attemptId` -> chuyển sang giao diện **Hosted Demo Payment Simulator** (`/checkout/simulator/[orderNumber]?attempt=[attemptId]`).

- **Wireframe ASCII — Hosted Demo Simulator**:
```text
Desktop & Mobile (Khung trung tâm tối đa 640px, nền #FBF9F4, card #F5F1E9):
+--------------------------------------------------------+
| MỘC GIA · CỔNG THANH TOÁN MÔ PHỎNG (DEMO ONLY)         |
+--------------------------------------------------------+
| [Badge #6B4E3B] MÔI TRƯỜNG KIỂM THỬ — KHÔNG GIAO DỊCH THẬT
|                                                        |
| Thanh toán đơn hàng MG-20261201-0001                   |
| Tổng số tiền:                       20.450.000 ₫       |
| Mã lượt thanh toán (Attempt):       att_...            |
|                                                        |
| [Hộp thông tin giữ tồn #FBF9F4, viền #D6CFC3]          |
| Sản phẩm đang được giữ trong kho đến 14:45 (15 phút).  |
| Vui lòng hoàn tất thao tác bên dưới.                   |
| ------------------------------------------------------ |
| Chọn kết quả mô phỏng để kiểm thử luồng máy chủ:       |
|                                                        |
| [   Mô phỏng: Thanh toán thành công (SUCCEEDED)   ]    |
| [   Mô phỏng: Thanh toán thất bại (FAILED)        ]    |
| [   Mô phỏng: Hủy giao dịch (CANCELLED)           ]    |
|                                                        |
| <- Quay lại kiểm tra trạng thái đơn hàng               |
+--------------------------------------------------------+
```

- **Quy tắc hiển thị thời gian giữ tồn 15 phút**:
  - Tính giờ kết thúc từ `reservationExpiresAt` của server (ví dụ `14:45`), trình bày bằng câu văn điềm tĩnh: `"Đơn hàng được giữ tồn kho trong 15 phút (đến 14:45)."`
  - **Cấm**: Đồng hồ đếm ngược nhảy từng giây gây lo âu, màu đỏ chớp, thanh tiến trình tụt nhanh.
- **Bảo mật & Chống gian lận trạng thái**:
  - Nút hành động trên Simulator gọi `POST /api/v1/demo/payments/{attemptId}/events` (khi QA/demo profile bật); nếu profile không bật, hiển thị thông báo rõ `"Cổng mô phỏng chưa được bật trên môi trường này"` + link kiểm tra trạng thái đơn.
  - Khi event trả về (hoặc user reload / bấm quay lại), điều hướng về `/orders/[orderNumber]`. Trang kết quả **chỉ tin dữ liệu từ `GET /api/v1/orders/{orderNumber}`**, tuyệt đối không đọc query string `?status=success`.

---

### Màn hình 6: Payment Result (4 trạng thái từ máy chủ trên `/orders/[orderNumber]`)

Trang `/orders/[orderNumber]` luôn gọi `GET /api/v1/orders/{orderNumber}` để lấy trạng thái mới nhất từ server và hiển thị khối banner kết quả tương ứng:

| Trạng thái từ Server | Màu sắc & Biểu tượng | Tiêu đề & Nội dung tiếng Việt | Hành động tiếp theo (Next Actions) |
|---|---|---|---|
| **`PAID`** (`orderStatus: CONFIRMED`, `paymentStatus: PAID`) | Nền `#E5F3E9`, viền `#3B6B4E`, chữ `#22543D` + biểu tượng dấu tích | **Thanh toán thành công** · `"Cảm ơn bạn. Thanh toán đã được xác nhận và đơn hàng của bạn đang được chuẩn bị."` | `Xem chi tiết đơn hàng` (bên dưới) · `Tiếp tục khám phá bộ sưu tập` (`/catalog`) |
| **`PENDING`** (`orderStatus: PENDING_PAYMENT`, `paymentStatus: PENDING`) | Nền `#F5F1E9`, viền `#6B4E3B`, chữ `#262921` + biểu tượng đồng hồ cát tĩnh | **Đang chờ xác nhận thanh toán** · `"Giao dịch của bạn đang được hệ thống kiểm tra. Đơn hàng được giữ tồn kho đến [HH:mm]."` | `Kiểm tra lại trạng thái` (refetch `GET /orders/{orderNumber}`) · `Tiếp tục thanh toán mô phỏng` (tạo attempt mới qua `POST /orders/{orderNumber}/payments`) |
| **`FAILED`** (`orderStatus: PENDING_PAYMENT`, `paymentStatus: FAILED`) | Nền `#FCE8E6`, viền `#9C4733`, chữ `#9C4733` + biểu tượng cảnh báo | **Thanh toán chưa thành công** · `"Giao dịch chưa được ghi nhận. Đơn hàng [orderNumber] vẫn được giữ tạm đến [HH:mm]; bạn có thể thử lại mà không bị tạo trùng đơn."` | **`Thử thanh toán lại`** (Primary Ink button -> gọi `POST /api/v1/orders/{orderNumber}/payments` với **`Idempotency-Key` mới**, mở Simulator với `attemptId` mới; **tuyệt đối không gọi `POST /orders`**) |
| **`CANCELLED`** (`orderStatus: PENDING_PAYMENT`, `paymentStatus: CANCELLED`) | Nền `#F5F1E9`, viền `#615D54`, chữ `#262921` + biểu tượng thông tin | **Giao dịch đã bị hủy** · `"Bạn đã hủy lượt thanh toán trước đó. Nếu vẫn muốn hoàn tất đơn [orderNumber], vui lòng thực hiện lại thanh toán trước [HH:mm]."` | **`Thử thanh toán trực tuyến lại`** (`POST /orders/{orderNumber}/payments`) · Lưu ý rõ: *"Nếu muốn đổi sang hình thức COD trong bản demo, vui lòng tạo đơn hàng mới từ giỏ hàng."* |
| **`EXPIRED`** (`orderStatus: EXPIRED`) | Nền `#FCE8E6`, viền `#9C4733`, chữ `#9C4733` | **Đơn hàng đã hết thời gian giữ hàng** · `"Thời hạn giữ tồn kho 15 phút đã kết thúc và sản phẩm đã được hoàn lại kho."` | Khóa nút thanh toán lại. Hiển thị CTA: `Khám phá bộ sưu tập` (`/catalog`) |

- **Xử lý `UNPAID` của COD**: Khi `paymentMethod === COD` (`orderStatus: CONFIRMED`, `paymentStatus: UNPAID`), không hiển thị như lỗi thanh toán — hiển thị banner thành công (`#E5F3E9` / `#3B6B4E`): **"Đặt hàng thành công (Thanh toán khi nhận hàng)"**, tách bạch badge `Trạng thái thanh toán: Chưa thanh toán (COD)`.

---

### Màn hình 7: Order Confirmation (`/orders/[orderNumber]`)

- **Thông tin bắt buộc trên trang (100% từ server snapshot)**:
  1. **Mã đơn hàng (`orderNumber`)**: Cỡ chữ nổi bật, kèm nút `"Sao chép mã"` (`44×44px`) và thông báo `aria-live="polite"` `"Đã sao chép mã đơn hàng"`.
  2. **Tách bạch các trạng thái độc lập** (hiển thị dạng lưới 2–4 ô thông tin rõ ràng, tuyệt đối không gộp chung):
     - `Trạng thái đơn hàng`: `Chờ thanh toán` (`PENDING_PAYMENT`) | `Đã xác nhận` (`CONFIRMED`) | `Đã hết hạn` (`EXPIRED`)
     - `Trạng thái thanh toán`: `Chưa thanh toán (COD)` (`UNPAID`) | `Đang chờ` (`PENDING`) | `Đã thanh toán` (`PAID`) | `Thất bại` (`FAILED`) | `Đã hủy` (`CANCELLED`)
     - `Giao hàng`: `Chưa giao hàng` (`UNFULFILLED`)
     - `Lắp đặt`: `Không yêu cầu` (`NOT_REQUIRED`)
  3. **Khối bảo mật dành riêng cho Guest (`X-Guest-Order-Token` cấp 1 lần)**:
     - Khi vừa đặt hàng xong ở chế độ Guest (lấy `guestAccessToken` từ response `POST /api/v1/orders` vừa tạo):
       - Hiển thị hộp thông báo quan trọng nền `#F5F1E9`, viền `#6B4E3B`:
       - Tiêu đề: **`Lưu liên kết / mã tra cứu đơn hàng (chỉ hiển thị một lần)`**
       - Nội dung: `"Vì bạn đặt hàng không cần tài khoản, hệ thống chỉ cấp mã tra cứu này một lần duy nhất để bảo mật thông tin đơn hàng. Hãy sao chép và lưu lại trước khi rời trang."`
       - Hiển thị `Mã tra cứu` + nút `"Sao chép mã tra cứu"` và `"Sao chép liên kết tra cứu"` (`/orders/lookup?orderNumber=...`). *(Bảo mật: không lưu token dạng URL nhạy cảm tự động vào lịch sử công cộng nếu không cần thiết, hoặc cảnh báo rõ khi chia sẻ link).*
  4. **Chi tiết snapshot đơn hàng**:
     - Thông tin người nhận & địa chỉ snapshot (họ tên, SĐT, email, địa chỉ).
     - Bảng/danh sách sản phẩm snapshot: tên sản phẩm, phiên bản, SKU, số lượng, đơn giá tại thời điểm đặt, thành tiền.
     - Bảng tiền: `Tạm tính`, `Phí giao hàng demo: 50.000 ₫`, `Tổng thanh toán` (`total` VND).

- **Wireframe ASCII (`/orders/[orderNumber]`)**:
```text
Desktop 1440px (Lưới 8/4 hoặc khối trung tâm 1040px):
+------------------------------------------------------------------------------+
| Header: MỘC GIA   ...                                                        |
+------------------------------------------------------------------------------+
| [Banner Trạng thái kết quả: PAID / COD CONFIRMED / FAILED / PENDING ...]     |
| H1: Đơn hàng MG-20261201-0001   [ Sao chép mã ]                              |
| Đặt lúc: 01/12/2026 14:30                                                    |
+------------------------------------------------------------------------------+
| [Chỉ hiện cho Guest khi vừa tạo đơn - viền #6B4E3B, nền #F5F1E9]             |
| LƯU MÃ TRA CỨU ĐƠN HÀNG (CHỈ HIỂN THỊ 1 LẦN)                                |
| Mã tra cứu: xxxxxxxx...   [ Sao chép mã tra cứu ]  [ Sao chép link tra cứu ] |
+------------------------------------------------------------------------------+
| Trạng thái đơn: Đã xác nhận | Thanh toán: Đã thanh toán | Giao hàng: Chưa giao|
+---------------------------------------------------+--------------------------+
| Sản phẩm trong đơn (Snapshot)                     | Thông tin nhận hàng      |
| - Bàn trà Chubu · Gỗ óc chó · x1    11.900.000 ₫  | Nguyễn Văn A             |
| - Ghế thư giãn Mộc · x1              8.500.000 ₫  | 0901234567               |
| ------------------------------------------------- | 123 Lê Lợi, P. Bến Thành |
| Tạm tính:                           20.400.000 ₫  | TP. Hồ Chí Minh          |
| Phí giao hàng demo:                     50.000 ₫  |                          |
| Tổng cộng:                          20.450.000 ₫  |                          |
+---------------------------------------------------+--------------------------+
```

---

### Màn hình 8: Order History (`/account/orders`, `/account/orders/[orderNumber]`) & Guest Lookup (`/orders/lookup`)

1. **Authenticated Order History (`/account/orders` — thay thế placeholder trong `AccountPage.tsx`)**:
   - Gọi `GET /api/v1/orders?page=1&size=10` (dùng `accountRequest` có Bearer token + refresh tự động).
   - Mỗi thẻ/dòng đơn hàng hiển thị:
     - `Mã đơn hàng` (`orderNumber`) + Ngày tạo
     - Tóm tắt sản phẩm (ví dụ: `"Bàn trà tròn Chubu và 1 sản phẩm khác"` hoặc tổng số món)
     - 2 badge tách biệt: `Trạng thái đơn` & `Thanh toán`
     - `Tổng tiền` (`total` VND, `tabular-nums`)
     - Nút/link `"Xem chi tiết →"` tới `/account/orders/[orderNumber]` (tối thiểu `44×44px`).
   - Có phân trang `Trang trước` / `Trang sau` khớp kiểu `.pagination` trong `commerce.css`.
   - **Trạng thái**:
     - `loading`: 3 skeleton cards `#F5F1E9`.
     - `empty`: `"Bạn chưa có đơn hàng nào"` + nút `"Khám phá bộ sưu tập"` (`/catalog`).
     - `error`: hộp `.auth-alert` + nút `"Thử lại"`.
     - `401`: tự refresh hoặc chuyển `/login` (đã có trong `AccountPage.tsx`).

2. **Authenticated Order Detail (`/account/orders/[orderNumber]`)**:
   - Dùng chung layout snapshot với Màn hình 7, gọi `GET /api/v1/orders/{orderNumber}` bằng Bearer token; có breadcrumb `Tài khoản / Đơn hàng / [orderNumber]` và nút `"Thử thanh toán lại"` nếu đủ điều kiện (`PENDING_PAYMENT` + `PENDING`/`FAILED`/`CANCELLED`).

3. **Guest Order Lookup (`/orders/lookup`)**:
   - Điểm vào từ Footer + trang `/login` + Header/menu di động (`"Tra cứu đơn hàng"`).
   - Form tối giản 2 trường (input mobile `>= 16px`, chiều cao `>= 44px`):
     - `Mã đơn hàng *` (`orderNumber`, placeholder: `"Ví dụ: MG-20261201-0001"`)
     - `Mã tra cứu đơn hàng *` (`guestToken`, mô tả: `"Mã được cấp một lần ngay sau khi bạn đặt hàng."`)
   - Submit gọi `GET /api/v1/orders/{orderNumber}` với header `X-Guest-Order-Token`.
   - Khi nhận `404` (không phân biệt sai mã đơn hay sai token theo đúng hợp đồng bảo mật):
     - Hiển thị hộp lỗi `#FCE8E6` viền `#9C4733`: `"Không tìm thấy đơn hàng hoặc mã tra cứu chưa chính xác. Vui lòng kiểm tra lại thông tin."`
   - Khi thành công: lưu token vào `sessionStorage` cho phiên hiện tại và hiển thị chi tiết đơn hàng (Màn hình 6 & 7) + cho phép `"Thử thanh toán lại"` nếu đơn còn ở trạng thái chờ thanh toán và chưa hết hạn giữ tồn.

---

## 4. Ảnh hưởng tới Frontend & Danh sách Component dùng lại

- **Component nên dùng lại / chuẩn hóa**:
  1. `OrderSummaryCard`: dùng chung giữa `/cart` (ước tính), `/checkout` (báo giá chính thức từ `quote`), và `/orders/[orderNumber]` (snapshot).
  2. `StatusBadge` (với 2 biến thể độc lập `orderStatus` và `paymentStatus`): mapping màu chuẩn `#3B6B4E`/`#E5F3E9`, `#6B4E3B`/`#F5F1E9`, `#9C4733`/`#FCE8E6`, `#615D54`/`#F5F1E9` — luôn kèm chữ tiếng Việt đầy đủ, không chỉ dùng màu.
  3. `AlertBanner`: dùng thống nhất cho thông báo đổi giá (walnut/ivory), cảnh báo xung đột `409`/hết hàng (alert), và thành công (success) với `role="alert"` hoặc `role="status"`.
  4. `SkeletonBlock`: khối chờ `#F5F1E9` dùng cho Cart, Checkout, Account Overview/Orders.
- **Route cần thêm / cập nhật**:
  - Cập nhật: `Header.tsx`, `products/[slug]/page.tsx` (+ `AddToCartControl.tsx`), `VariantSelector.tsx`, `CartPage.tsx`, `cart.css`, `AccountPage.tsx`.
  - Tạo mới: `/checkout` (`page.tsx` + `checkout.css`), `/checkout/simulator/[orderNumber]` (hoặc state tích hợp), `/orders/[orderNumber]`, `/orders/lookup`, `/account/orders/[orderNumber]`, và `lib/checkout-api.ts` (quản lý `quote`, `createOrder`, `getOrder`, `listOrders`, `createPaymentAttempt`, `sendDemoPaymentEvent` + `Idempotency-Key`).
  - Kiểm tra cookie path: Đảm bảo thao tác `MG_CART` hoạt động ổn định trên `/api/v1/checkout/quote` và `/api/v1/orders` theo đúng `DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md`.

---

## 5. Checklist nghiệm thu UI/UX cho Phase 4 (QA & Browser Testing)

- [ ] **Header & PDP**: Nút `Giỏ hàng (N)` xuất hiện trên Header ở mọi breakpoint (`1440`, `390`, `320`); PDP thêm được SKU vào giỏ, vô hiệu hóa đúng khi hết hàng, thông báo `aria-live` rõ ràng.
- [ ] **Cart (`/cart`)**: Nút `Tiếp tục đặt hàng` mở khóa khi `canCheckout === true`, khóa kèm giải thích khi có SKU hết hàng; notice đổi giá hiện rõ `[Giá cũ] -> [Giá mới]`; nút `Xóa` >= `44×44px` và trả focus hợp lý; `320px` không tràn ngang.
- [ ] **Checkout (`/checkout`)**: Guest checkout không ép đăng nhập; tài khoản đăng nhập chọn được địa chỉ đã lưu (`addressId`) hoặc nhập mới (`line1`, `ward`, `province`); trường tầng/thang máy ghi rõ tùy chọn/provisional demo; hiển thị `Phí giao hàng demo 50.000 ₫`.
- [ ] **Payment Selection & Chống trùng lặp**: `SIMULATOR` ghi rõ không thu thập thẻ thật; `termsAccepted` mặc định chưa tick; click đúp nút đặt hàng không gửi 2 đơn (`Idempotency-Key` + nút `disabled`); xử lý `409` bảo toàn dữ liệu đã nhập.
- [ ] **Simulator & Reservation**: Thời gian giữ tồn 15 phút trình bày điềm tĩnh (không đồng hồ nhấp nháy/scarcity banner); query URL giả mạo `?status=success` không làm trang kết quả hiện `PAID`.
- [ ] **4 Trạng thái Payment Result & Confirmation**: `PAID`, `PENDING`, `FAILED`, `CANCELLED` (và `EXPIRED`, `COD UNPAID`) hiển thị đúng từ server; `Thử thanh toán lại` dùng `POST /orders/{orderNumber}/payments` không tạo đơn mới; `orderStatus` và `paymentStatus` tách biệt; Guest thấy hướng dẫn lưu `X-Guest-Order-Token` cấp 1 lần.
- [ ] **Order History & Lookup**: `/account/orders` tải danh sách thật có phân trang; `/orders/lookup` trả thông báo trung tính khi sai mã/`404`.
- [ ] **Accessibility & Responsive**:
  - Kiểm tra trọn luồng bằng bàn phím (`Tab`, `Shift+Tab`, `Enter`, `Space`, mũi tên) tại `1440px`, `390px`, `320px`, và `200%` zoom.
  - Focus ring `#A66635` (3px) hiển thị rõ và không bị sticky summary che khuất.
  - Toàn bộ input trên mobile `>= 16px`, touch target `>= 44×44px`, độ tương phản đạt WCAG 2.2 AA (`>= 4.5:1` văn bản thường).
  - Kiểm tra `prefers-reduced-motion: reduce`: tắt mọi hiệu ứng dịch chuyển/chuyển động ngay lập tức.
