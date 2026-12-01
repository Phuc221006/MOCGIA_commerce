# Đặc tả Use Case — Mộc Gia Commerce (Phase 1 / Demo 01/12)

**Chủ sở hữu tài liệu:** Business Analyst Lead & Solution Architect (Antigravity)  
**Ngày lập:** 2026-12-01  
**Tài liệu nguồn:**
- SRS gốc: `docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx` (bản trích `docs/discovery/SRS_EXTRACT.txt`) — **Trạng thái: SRS v1.0 đang chờ phê duyệt (pending approval), chưa có sign-off chính thức.**
- Hợp đồng API & dữ liệu hiện hành: `docs/api/CART_API_CONTRACT.md`, `docs/api/DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md`, `docs/data/DEMO_CHECKOUT_ORDER_PAYMENT_ERD.md`.
- Trạng thái dự án & quyết định: `coordination/PROJECT_STATE.md`, `docs/coordination/DECISIONS.md`, `docs/coordination/TASK_BOARD.md`.

> [!IMPORTANT]
> **Phân định rõ trạng thái phê duyệt (Governance Notice):**
> 1. **Đã được phê duyệt (Approved):** Guest Checkout (`DEC-039` / `Q-02`, Product Owner phê duyệt 2026-11-17); quy tắc giỏ hàng `MG-015` (`DEC-042`, `DEC-043`, `DEC-044`); các lát cắt đã triển khai `MG-013B`, `MG-014`, `MG-015`.
> 2. **Đề xuất / Giả định tạm thời cho Demo 01/12 (Provisional — Issue #2 / `DEMO-1201-A`):** Áp dụng cho SKU sẵn kho (`fulfillment_type = 'stock'`), đơn vị tiền tệ VND số nguyên, phí giao hàng cố định `50.000 VND` (`"Phí giao hàng demo"`), hiệu lực báo giá `5 phút`, thời hạn giữ tồn `15 phút`, phương thức `COD` và cổng mô phỏng `SIMULATOR` (`qa`/`demo` profile). **Các giả định này KHÔNG phải là phê duyệt chính thức cho SRS v1.0 hay cấu hình production.**
> 3. **Còn mở (Open):** SRS v1.0, các giả định nền `A-01..06`, câu hỏi `Q-01`, `Q-03..30`, các quyết định `DEC-031..036`, và các khoảng trống `GAP-01..12`.

---

## 1. Bảng phân loại trạng thái triển khai & Hệ thống sơ đồ

| Phân hệ / Nhóm năng lực | Mã Use Case / Tham chiếu SRS | Trạng thái triển khai | Sơ đồ liên kết |
| --- | --- | --- | --- |
| Định danh & Tài khoản khách hàng | `FR-IDN-01..05`, `UC-01` | `Đã triển khai (MG-013B/014/015)` | [01-system-overview.puml](./01-system-overview.puml) |
| Tìm kiếm, Lọc & Xem Catalog / PDP | `FR-CAT-01..05`, `FR-SRH-01..07`, `FR-PDP-01..03`, `UC-02`, `UC-03` | `Đã triển khai (MG-013B/014/015)` | [01-system-overview.puml](./01-system-overview.puml) |
| Giỏ hàng & Repricing / Merge | `UC-CAR-01..05` (`FR-CAR-01..04`, `FR-CAR-09`, `BR-CAR-01`, `BR-INV-01`) | `Đã triển khai (MG-013B/014/015)` | [02-shopping-cart.puml](./02-shopping-cart.puml) |
| Checkout & Báo giá & Giữ tồn 15 phút | `UC-CHK-01..04` (`FR-CHK-01..05`, `07..10`, `UC-04`) | `Đang triển khai cho Demo 01/12 (Issue #2)` | [03-checkout-payment.puml](./03-checkout-payment.puml) |
| Thanh toán COD & Simulator đã ký | `UC-PAY-01..04` (`FR-PAY-01..06`, `UC-05`, `DEC-031`) | `Đang triển khai cho Demo 01/12 (Issue #2)` | [03-checkout-payment.puml](./03-checkout-payment.puml) |
| Xem lịch sử, Chi tiết 6 chiều & Tra cứu Guest | `UC-ORD-01..03` (`FR-ORD-01`, `FR-CHK-01`, Mục 3.7) | `Đang triển khai cho Demo 01/12 (Issue #2)` | [04-order-management.puml](./04-order-management.puml) |
| Voucher & Ước tính giao lắp trên Cart/PDP | `FR-CAR-05..06`, `FR-CAR-10`, `FR-PDP-04` | `Dự kiến theo SRS` | [02-shopping-cart.puml](./02-shopping-cart.puml) |
| Báo giá thủ công, VAT, Tích hợp PSP thật | `FR-CHK-06`, `FR-CHK-11..12`, `FR-PAY-07..12`, `UC-12` | `Dự kiến theo SRS` | [01-system-overview.puml](./01-system-overview.puml), [03-checkout-payment.puml](./03-checkout-payment.puml) |
| Hủy đơn, Split Order, Giao lắp, Đổi trả/Bảo hành, Review | `FR-ORD-02..12`, `FR-FUL-01..12`, `FR-AFT-01..12`, `FR-REV-01..07`, `UC-06..08` | `Dự kiến theo SRS` | [01-system-overview.puml](./01-system-overview.puml), [04-order-management.puml](./04-order-management.puml) |
| Admin Portal (Catalog, Kho, Promo, CSKH, Audit, RBAC) | `FR-IDN-07/11`, `FR-CAT-01..12`, `FR-OPS-01..14`, `UC-09..12` | `Dự kiến theo SRS` | [01-system-overview.puml](./01-system-overview.puml), [04-order-management.puml](./04-order-management.puml) |

---

## 2. Đặc tả chi tiết Use Case — Giỏ hàng (`UC-CAR-01..05`)

### UC-CAR-01: Xem giỏ hàng và tính lại giá, kiểm tra tồn từ server
1. **Mã Use Case:** `UC-CAR-01` | **Tham chiếu SRS:** `FR-CAR-01`, `FR-CAR-04`, `BR-CAR-01`, `BR-PRC-01`, `BR-INV-01`, `FE-04` | **Trạng thái:** `Đã triển khai (MG-013B/014/015)` | **Endpoint:** `GET /api/v1/cart`
2. **Actor:**
   - **Chính:** `Khách vãng lai` (Guest), `Khách hàng đã đăng nhập` (Authenticated Customer)
   - **Phụ:** Các module nội bộ `Pricing` và `Inventory` (cung cấp giá hiệu lực và ATP)
3. **Mục tiêu:** Hiển thị danh sách sản phẩm hiện tại trong giỏ hàng kèm đơn giá, thành tiền, trạng thái khả dụng định tính và cảnh báo thay đổi mới nhất do server tính toán theo thời gian thực.
4. **Tiền điều kiện:**
   - Người dùng truy cập trang `/cart` hoặc mở ngăn kéo giỏ hàng (mini-cart).
   - Nếu là `Khách hàng đã đăng nhập`: phiên JWT hợp lệ; nếu là `Khách vãng lai`: chưa có cookie hoặc có cookie `MG_CART` hợp lệ chưa hết hạn.
5. **Hậu điều kiện:**
   - **Thành công:** Hệ thống trả về DTO giỏ hàng với giá và trạng thái khả dụng mới nhất từ server, cập nhật `last_seen_unit_price` và gia hạn TTL hoạt động (`14 ngày` cho Guest, `30 ngày` cho Customer). Không giữ tồn kho (`reserved` giữ nguyên). Nếu Guest chưa có giỏ hoạt động, hệ thống tạo giỏ mới và cấp cookie `HttpOnly` `MG_CART` (path `/api/v1`).
   - **Thất bại:** Nếu cookie `MG_CART` gửi lên không hợp lệ/không tồn tại trong DB, trả lỗi `404 CART_NOT_FOUND` (cần xóa cookie cũ/tạo giỏ mới để tránh khóa giao diện); lỗi hệ thống trả `500` với `correlation_id`.
6. **Luồng chính:**
   1. Client gửi yêu cầu `GET /api/v1/cart` kèm Bearer JWT (nếu đã đăng nhập) hoặc cookie `MG_CART` (nếu là khách vãng lai).
   2. Backend xác định ngữ cảnh giỏ hàng: khóa dòng khách hàng nếu đã đăng nhập hoặc tra cứu bản băm SHA-256 của `MG_CART` nếu là khách vãng lai; nếu quá hạn (`expires_at <= now`) thì đánh dấu `EXPIRED` và khởi tạo giỏ mới.
   3. Backend truy vấn danh sách `cart_item`, đồng thời đọc bảng giá hiệu lực (`channel = 'storefront'`) tại thời điểm hiện tại và tồn khả dụng `ATP = on_hand - reserved - blocked` từ Inventory.
   4. Với từng dòng hàng, server kiểm tra trạng thái Product (`PUBLISHED`), SKU (`ACTIVE`), fulfillment type, `max_per_order`, so sánh `current_unit_price` với `last_seen_unit_price` để gắn cảnh báo `PRICE_UPDATED` nếu chênh lệch, và gán trạng thái định tính (`AVAILABLE`, `LOW_STOCK` khi `1 <= ATP <= 3`, `MADE_TO_ORDER`, `OUT_OF_STOCK`, `QUANTITY_EXCEEDS_AVAILABILITY`, `PRICE_UNAVAILABLE`, `DISCONTINUED`, `UNAVAILABLE`).
   5. Server tính tổng tiền hàng (`subtotal`), tổng số lượng (`totalItems`), cờ `canCheckout` (chỉ `true` khi giỏ không rỗng và mọi dòng đều ở trạng thái `AVAILABLE`, `LOW_STOCK` hoặc `MADE_TO_ORDER` và không vượt giới hạn) và danh sách `warnings`.
   6. Server lưu `last_seen_unit_price` mới, gia hạn `expires_at` của giỏ và trả phản hồi `200 OK` với header `Cache-Control: no-store`.
   7. Storefront hiển thị danh sách sản phẩm, giá cũ gạch ngang (nếu có `PRICE_UPDATED`), nhãn tồn định tính (tuyệt đối không hiển thị số lượng tồn chính xác) và nút tiến hành đặt hàng theo `canCheckout`.
7. **Luồng thay thế:**
   - **A1 (Giỏ hàng rỗng):** Nếu giỏ chưa có dòng nào, server trả `items: []`, `totalItems: 0`, `subtotal: "0"`, `canCheckout: false`; giao diện hiển thị trạng thái rỗng kèm CTA quay lại Catalog.
   - **A2 (Giá sản phẩm thay đổi):** Nếu đơn giá hiệu lực thay đổi so với `last_seen_unit_price`, server trả cả `previousUnitPrice`, `currentUnitPrice` và cảnh báo `PRICE_UPDATED` để khách hàng biết trước khi sang Checkout (`BR-CAR-01`).
8. **Luồng ngoại lệ:**
   - **E1 (Cookie `MG_CART` không hợp lệ / không tìm thấy):** Trả `404 CART_NOT_FOUND`.
   - **E2 (Có dòng hết hàng / ngừng bán / thiếu giá):** `canCheckout` chuyển `false`; khách không thể bấm Checkout cho đến khi điều chỉnh hoặc xóa dòng lỗi.

---

### UC-CAR-02: Thêm sản phẩm (SKU) từ PDP vào giỏ hàng
1. **Mã Use Case:** `UC-CAR-02` | **Tham chiếu SRS:** `FR-CAR-01`, `FR-CAR-02`, `FR-CAR-09`, `FR-PDP-06`, `BR-CAT-04`, `BR-CAR-01` | **Trạng thái:** `Đã triển khai (MG-013B/014/015)` | **Endpoint:** `POST /api/v1/cart/items`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Catalog`, `Pricing`, `Inventory`
3. **Mục tiêu:** Thêm một SKU hợp lệ cùng số lượng mong muốn từ trang chi tiết sản phẩm (PDP) vào giỏ hàng hiện tại mà không giữ tồn hay khóa giá.
4. **Tiền điều kiện:**
   - Người dùng đã chọn đủ tổ hợp thuộc tính để xác định đúng `skuId` trên PDP.
   - Sản phẩm đang `PUBLISHED`, SKU đang `ACTIVE`, có giá hiệu lực và đủ điều kiện thêm giỏ.
   - Client có CSRF token hợp lệ (`X-XSRF-TOKEN`) khi thao tác mutation qua cookie.
5. **Hậu điều kiện:**
   - **Thành công:** Dòng `cart_item` được tạo mới hoặc cộng dồn số lượng nếu SKU đã có trong giỏ; trả về trạng thái giỏ hàng đã tính lại giá từ server (`200 OK`). Nếu là Guest chưa có giỏ, cấp cookie `MG_CART` mới. Tồn kho `reserved` không thay đổi.
   - **Thất bại:** Giỏ hàng không bị thay đổi dở dang; trả mã lỗi cấu trúc chuẩn (`400`, `403`, `404`, `429`).
6. **Luồng chính:**
   1. Người dùng chọn số lượng (từ 1 đến giới hạn cho phép) trên PDP và nhấn "Thêm vào giỏ hàng".
   2. Client gửi `POST /api/v1/cart/items` chỉ chứa `{ "skuId": "<uuid>", "quantity": <int> }` kèm header CSRF.
   3. Backend kiểm tra rate limit (`60` thao tác/phút/IP), validate schema JSON nghiêm ngặt (từ chối mọi trường giá, giảm giá, tổng tiền do client tự gửi).
   4. Backend kiểm tra `quantity` nguyên dương (`1..10`) và sự tồn tại của SKU công khai (`SKU ACTIVE`, `Product PUBLISHED`, `published = true`).
   5. Backend tính tổng số lượng sau khi cộng dồn với dòng cùng `skuId` đã có trong giỏ (nếu có); kiểm tra giới hạn `min(10, sku.maxPerOrder)`, giới hạn tối đa `50` dòng phân biệt trong giỏ, giá hiệu lực khác null và `ATP >= total` (trừ `made_to_order` theo rule hiện hành của Cart, chặn `transfer`).
   6. Backend chèn mới hoặc cập nhật `quantity` trong `cart_item`, sau đó gọi lại quy trình tính giá/tồn server-side (bao gồm `UC-CAR-01` bước 3–6).
   7. Storefront cập nhật số lượng biểu tượng giỏ hàng và hiển thị thông báo đã thêm thành công.
7. **Luồng thay thế:**
   - **A1 (SKU đã có trong giỏ):** Thay vì tạo dòng trùng lặp, hệ thống cộng dồn số lượng vào dòng hiện hữu và kiểm tra lại giới hạn tối đa (`<= 10` và `<= ATP`).
   - **A2 (Guest chưa có giỏ hàng):** Hệ thống tự động tạo bản ghi `cart` cho khách vãng lai với token ngẫu nhiên băm SHA-256 và gắn cookie `MG_CART` (`HttpOnly`, `SameSite=Lax`, `Path=/api/v1`, TTL `14 ngày`).
8. **Luồng ngoại lệ:**
   - **E1 (Client gửi kèm trường giá/tổng giả mạo):** Trả `400 INVALID_CART_REQUEST`.
   - **E2 (SKU ngừng bán / chưa publish):** Trả `404 SKU_UNAVAILABLE`.
   - **E3 (Chưa có giá hoặc không đủ số lượng/ATP):** Trả `400 PRICE_UNAVAILABLE` hoặc `400 QUANTITY_UNAVAILABLE`.
   - **E4 (Vượt quá 50 dòng phân biệt hoặc số lượng > 10 / maxPerOrder):** Trả `400 CART_LIMIT_REACHED` hoặc `400 INVALID_QUANTITY`.
   - **E5 (Thiếu CSRF hoặc vượt rate limit):** Trả `403` (CSRF) hoặc `429` (`RATE_LIMITED`).

---

### UC-CAR-03: Cập nhật số lượng sản phẩm trong giỏ hàng
1. **Mã Use Case:** `UC-CAR-03` | **Tham chiếu SRS:** `FR-CAR-01`, `FR-CAR-04`, `FR-CAR-09`, `BR-INV-01` | **Trạng thái:** `Đã triển khai (MG-013B/014/015)` | **Endpoint:** `PATCH /api/v1/cart/items/{itemId}`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Pricing`, `Inventory`
3. **Mục tiêu:** Thay đổi số lượng của một dòng sản phẩm đang nằm trong giỏ hàng và nhận tổng tiền mới được tính lại từ server.
4. **Tiền điều kiện:**
   - Giỏ hàng đang ở trạng thái `ACTIVE` và chứa dòng `itemId` thuộc quyền sở hữu của người gọi.
   - Có CSRF token hợp lệ.
5. **Hậu điều kiện:**
   - **Thành công:** Số lượng của dòng `itemId` được cập nhật trong DB; toàn bộ giỏ hàng được tính lại giá và kiểm tra tồn.
   - **Thất bại:** Số lượng cũ trong giỏ được giữ nguyên; UI khôi phục giá trị hợp lệ trước đó và hiển thị thông báo lỗi cụ thể.
6. **Luồng chính:**
   1. Người dùng nhấn nút tăng/giảm (`+`/`-`) hoặc nhập số lượng mới tại trang `/cart`.
   2. Client gửi `PATCH /api/v1/cart/items/{itemId}` với body `{ "quantity": <int> }` và header CSRF.
   3. Backend kiểm tra rate limit, allowlist trường JSON (`quantity` duy nhất), giá trị nguyên `1..10`.
   4. Backend xác minh `itemId` thuộc đúng giỏ hàng của người dùng hiện tại (chống IDOR).
   5. Backend kiểm tra lại SKU còn công khai, giá hiện hành tồn tại, số lượng `<= min(10, maxPerOrder)` và `ATP >= quantity` (trừ `made_to_order`).
   6. Backend cập nhật `cart_item.quantity` và thực thi bước tính lại giá/tồn server-side (include).
   7. Storefront cập nhật thành tiền dòng, tạm tính giỏ hàng và thông báo trạng thái cho trình đọc màn hình (`aria-live="polite"`).
7. **Luồng thay thế:**
   - **A1 (Người dùng giảm về 0 trên giao diện):** Nếu UI có nút giảm khi đang ở `1` hoặc nút "Xóa", UI chuyển sang gọi `UC-CAR-04` (`DELETE /api/v1/cart/items/{itemId}`) thay vì gửi `quantity = 0` vào `PATCH`.
8. **Luồng ngoại lệ:**
   - **E1 (`itemId` không thuộc giỏ người gọi / không tồn tại):** Trả `404 CART_ITEM_NOT_FOUND`.
   - **E2 (SKU không còn bán hoặc thiếu tồn cho số lượng mới):** Trả `400 SKU_UNAVAILABLE` hoặc `400 QUANTITY_UNAVAILABLE`; số lượng cũ giữ nguyên.
   - **E3 (`quantity < 1` hoặc `> 10` hoặc kiểu không nguyên):** Trả `400 INVALID_QUANTITY` / `INVALID_CART_REQUEST`.

---

### UC-CAR-04: Xóa sản phẩm hoặc xóa toàn bộ giỏ hàng
1. **Mã Use Case:** `UC-CAR-04` | **Tham chiếu SRS:** `FR-CAR-01`, `FE-04` | **Trạng thái:** `Đã triển khai (MG-013B/014/015)` | **Endpoint:** `DELETE /api/v1/cart/items/{itemId}`, `DELETE /api/v1/cart`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Pricing`, `Inventory`
3. **Mục tiêu:** Loại bỏ một dòng sản phẩm không còn nhu cầu (hoặc dòng lỗi/hết hàng) hoặc làm trống hoàn toàn giỏ hàng hiện tại.
4. **Tiền điều kiện:**
   - Người dùng sở hữu một giỏ hàng đang hoạt động; với thao tác xóa dòng, `itemId` phải thuộc giỏ đó.
   - Có CSRF token hợp lệ.
5. **Hậu điều kiện:**
   - **Thành công:** Dòng `cart_item` (hoặc toàn bộ các dòng trong giỏ) bị xóa khỏi DB; giỏ hàng được tính lại giá/cảnh báo/cờ `canCheckout` và trả về kết quả mới.
   - **Thất bại:** Trạng thái giỏ không đổi; trả lỗi có cấu trúc.
6. **Luồng chính:**
   1. Người dùng chọn "Xóa" trên một dòng sản phẩm hoặc chọn "Xóa toàn bộ giỏ hàng" (có xác nhận trên UI).
   2. Client gửi `DELETE /api/v1/cart/items/{itemId}` (xóa dòng) hoặc `DELETE /api/v1/cart` (xóa hết) kèm CSRF.
   3. Backend kiểm tra rate limit và ngữ cảnh sở hữu giỏ hàng.
   4. Với xóa từng dòng, backend xác minh `itemId` thuộc giỏ hiện tại rồi xóa bản ghi `cart_item`; với xóa toàn bộ, xóa mọi `cart_item` của `cart_id`.
   5. Backend chạy lại quy trình tính giá/tồn server-side (include) cho các dòng còn lại (hoặc trả giỏ rỗng).
   6. Storefront xóa dòng khỏi giao diện với hiệu ứng chuyển động an toàn (`prefers-reduced-motion`), cập nhật tổng tiền và chuyển focus hợp lý.
7. **Luồng thay thế:**
   - **A1 (Xóa dòng lỗi cuối cùng làm giỏ sẵn sàng Checkout):** Các dòng còn lại đều hợp lệ nên `canCheckout` chuyển từ `false` sang `true`.
   - **A2 (Xóa hết hoặc xóa dòng cuối cùng):** Giỏ chuyển sang trạng thái rỗng (`items: []`, `subtotal: "0"`, `canCheckout: false`).
8. **Luồng ngoại lệ:**
   - **E1 (`itemId` không tồn tại hoặc thuộc giỏ người khác):** Trả `404 CART_ITEM_NOT_FOUND`.
   - **E2 (Thiếu CSRF hoặc vượt rate limit):** Trả `403` hoặc `429`.

---

### UC-CAR-05: Hợp nhất giỏ hàng khách vãng lai khi đăng nhập
1. **Mã Use Case:** `UC-CAR-05` | **Tham chiếu SRS:** `FR-CAR-03`, `BR-CAR-01`, `DEC-043`, `TS-CAR-01` | **Trạng thái:** `Đã triển khai (MG-013B/014/015)` | **Endpoint:** `POST /api/v1/cart/merge`
2. **Actor:**
   - **Chính:** `Khách hàng đã đăng nhập` (người dùng vừa đăng nhập hoặc vừa xác minh tài khoản khi đang có `MG_CART`)
   - **Phụ:** Module `Identity`, `Pricing`, `Inventory`
3. **Mục tiêu:** Chuyển hoặc gộp an toàn các sản phẩm từ giỏ hàng khách vãng lai (`MG_CART`) vào giỏ hàng gắn với tài khoản khách hàng sau khi xác thực thành công, bảo đảm idempotent và không vượt giới hạn.
4. **Tiền điều kiện:**
   - Người dùng đã xác thực thành công và có Bearer JWT hợp lệ.
   - Trình duyệt có hoặc không có cookie `MG_CART` từ phiên khách vãng lai trước đó.
5. **Hậu điều kiện:**
   - **Thành công:** Các dòng trong giỏ khách được chuyển/cộng dồn vào giỏ tài khoản; giỏ khách chuyển sang `status = 'MERGED'` gắn `merged_into_cart_id`; cookie `MG_CART` bị xóa (`Max-Age=0`); giỏ sau gộp được tính lại giá/tồn. Gọi lặp lại endpoint này không gây cộng trùng.
   - **Thất bại:** Nếu tổng số dòng phân biệt vượt `50`, giao dịch rollback hoàn toàn và **giỏ khách vẫn được giữ nguyên**; trả lỗi `400 CART_LIMIT_REACHED`.
6. **Luồng chính:**
   1. Ngay sau khi người dùng đăng nhập (`POST /api/v1/auth/login`) hoặc xác thực thành công, frontend phát hiện ngữ cảnh vừa đăng nhập và gọi `POST /api/v1/cart/merge` (kèm Bearer JWT, cookie `MG_CART` nếu có, và CSRF).
   2. Backend kiểm tra định danh `customer` từ JWT (nếu thiếu trả `401 UNAUTHENTICATED`).
   3. Backend khóa dòng khách hàng (`lockCustomer`) và nạp giỏ `ACTIVE` của tài khoản (tạo mới nếu chưa có hoặc giỏ cũ đã hết hạn).
   4. Backend tra cứu giỏ khách theo `sha256(MG_CART)`; kiểm tra tổng số SKU phân biệt sau hợp nhất không vượt quá `50`.
   5. Trong một giao dịch DB nguyên tử, với từng dòng của giỏ khách:
      - Nếu SKU chưa có trong giỏ tài khoản: thêm dòng mới với `min(combined, maxPerOrder)`.
      - Nếu SKU đã có trong giỏ tài khoản: cộng dồn số lượng và kẹp trần `quantity = min(min(10, maxPerOrder), userQty + guestQty)`. Nếu bị kẹp trần, ghi nhận cảnh báo `QUANTITY_CLAMPED_TO_LIMIT`.
   6. Backend đánh dấu giỏ khách `status = 'MERGED'`, ghi `merged_into_cart_id = target_cart_id`.
   7. Backend chạy lại quy trình tính giá/tồn server-side (include), xóa cookie `MG_CART` qua `Set-Cookie: Max-Age=0` và trả giỏ đã hợp nhất cùng cảnh báo.
7. **Luồng thay thế:**
   - **A1 (Không có cookie `MG_CART` hoặc giỏ khách đã `MERGED` / hết hạn):** Hệ thống bỏ qua gộp (idempotent no-op), xóa cookie `MG_CART` nếu cần và trả về giỏ hàng hiện tại của tài khoản mà không nhân đôi số lượng (`TS-CAR-01`).
   - **A2 (Bị kẹp trần số lượng khi cộng trùng SKU):** Giỏ vẫn hợp nhất thành công với số lượng tối đa cho phép và kèm warning `QUANTITY_CLAMPED_TO_LIMIT`.
8. **Luồng ngoại lệ:**
   - **E1 (Chưa đăng nhập / JWT không hợp lệ):** Trả `401 UNAUTHENTICATED`.
   - **E2 (Tổng số dòng phân biệt sau hợp nhất > 50):** Rollback transaction, trả `400 CART_LIMIT_REACHED`, giữ nguyên giỏ khách để người dùng xử lý thủ công.

---

## 3. Đặc tả chi tiết Use Case — Checkout (`UC-CHK-01..04`)

### UC-CHK-01: Bắt đầu Checkout và kiểm tra điều kiện giỏ hàng
1. **Mã Use Case:** `UC-CHK-01` | **Tham chiếu SRS:** `FR-CHK-01`, `FR-CHK-10`, `FR-CAR-04`, `BR-CAR-01`, `DEC-039`, `NFR-UX-01` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Tuyến UI:** `/checkout` (đọc từ `GET /api/v1/cart`)
2. **Actor:**
   - **Chính:** `Khách vãng lai` (được phép theo `DEC-039`), `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Cart`, `Identity` (tải sổ địa chỉ nếu đã đăng nhập)
3. **Mục tiêu:** Đưa người dùng từ giỏ hàng hợp lệ vào phiên Checkout nhiều bước rõ ràng (không quá 4 bước theo `NFR-UX-01`), hiển thị tóm tắt sản phẩm/giá mới nhất và tách biệt luồng khách vãng lai với khách đã đăng nhập mà không ép tạo tài khoản.
4. **Tiền điều kiện:**
   - Người dùng có giỏ hàng `ACTIVE` với ít nhất 1 sản phẩm (`totalItems >= 1`).
   - Mọi dòng trong giỏ ở trạng thái cho phép đặt hàng (`canCheckout == true`) và trong phạm vi Demo 01/12 phải là hàng sẵn kho (`fulfillment_type = 'stock'`).
5. **Hậu điều kiện:**
   - **Thành công:** Giao diện Checkout mở ra với dữ liệu giỏ hàng đã đồng bộ từ server, thanh tiến trình bước 1 (Thông tin giao hàng) sẵn sàng; khách đăng nhập được nạp sẵn hồ sơ và sổ địa chỉ (`GET /api/v1/account/addresses`).
   - **Thất bại:** Nếu giỏ rỗng hoặc có dòng chặn checkout, người dùng được giữ lại/điều hướng về `/cart` với thông báo lý do cụ thể.
6. **Luồng chính:**
   1. Từ `/cart`, người dùng nhấn nút "Tiến hành đặt hàng" (Checkout).
   2. Hệ thống tải lại trạng thái giỏ hàng hiện tại từ `GET /api/v1/cart` (đảm bảo giá và khả dụng là mới nhất).
   3. Nếu giỏ hợp lệ (`canCheckout == true`), hệ thống điều hướng sang `/checkout` (tối đa 4 bước: Giao hàng → Báo giá/Vận chuyển → Thanh toán → Xác nhận/Hoàn tất).
   4. Nếu là `Khách hàng đã đăng nhập`, frontend đồng thời nạp thông tin hồ sơ (`/api/v1/auth/me`) và sổ địa chỉ (`/api/v1/account/addresses`) để gợi ý điền sẵn.
   5. Nếu là `Khách vãng lai`, giao diện hiển thị biểu mẫu nhập thông tin liên hệ và địa chỉ trực tiếp, có tùy chọn đăng nhập (nhưng không bắt buộc theo `DEC-039`).
7. **Luồng thay thế:**
   - **A1 (Khách vãng lai chọn đăng nhập ngay tại cửa vào Checkout):** Sau khi đăng nhập thành công, client thực hiện `UC-CAR-05` (`POST /api/v1/cart/merge`) rồi quay lại Checkout với giỏ đã hợp nhất.
   - **A2 (Tải lại trang giữa chừng / Refresh):** Trang Checkout nạp lại giỏ hàng từ server và khôi phục an toàn mà không tạo đơn nháp trùng (`FR-CHK-10`).
8. **Luồng ngoại lệ:**
   - **E1 (Giỏ rỗng hoặc có SKU hết hàng / ngừng bán / thiếu giá):** Chặn vào Checkout, giữ hoặc chuyển về `/cart` và hiển thị cảnh báo chi tiết.
   - **E2 (Giỏ có SKU `made_to_order` hoặc `transfer` trong Demo 01/12):** Mặc dù `CartService` đánh dấu `MADE_TO_ORDER` là sẵn sàng, Demo 01/12 chỉ hỗ trợ `stock`, nên bước tạo báo giá/đặt hàng sẽ trả `409 CHECKOUT_UNAVAILABLE` (xem mục Phát hiện kỹ thuật ở Phần 7).

---

### UC-CHK-02: Nhập hoặc chọn địa chỉ và thông tin giao hàng
1. **Mã Use Case:** `UC-CHK-02` | **Tham chiếu SRS:** `FR-CHK-02`, `FR-CHK-03`, `FR-IDN-05`, `BR-CHK-02`, `NFR-A11Y-04` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Input của:** `POST /api/v1/checkout/quote`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Identity` (sổ địa chỉ khách hàng)
3. **Mục tiêu:** Thu thập đầy đủ và hợp lệ thông tin người nhận hàng (`fullName`, `phone`, `email`) cùng địa chỉ giao hàng (`line1`, `ward`, `province` hoặc `addressId` cho khách đã đăng nhập) để phục vụ tính báo giá và chụp snapshot đơn hàng.
4. **Tiền điều kiện:**
   - Người dùng đang ở bước nhập thông tin giao hàng trong `UC-CHK-01`.
5. **Hậu điều kiện:**
   - **Thành công:** Thông tin liên hệ và địa chỉ giao hàng đạt chuẩn validate được sẵn sàng gửi lên server để tính báo giá (`UC-CHK-03`). Thay đổi sổ địa chỉ sau này không ảnh hưởng đến snapshot của đơn đã tạo (`BR-CHK-02`).
   - **Thất bại:** Lỗi được gắn trực tiếp vào từng trường tương ứng và vùng tóm tắt lỗi, giữ nguyên dữ liệu đã nhập (`NFR-UX-02`, `NFR-A11Y-04`).
6. **Luồng chính:**
   1. Người dùng nhập hoặc kiểm tra thông tin người nhận: họ tên (`fullName`), số điện thoại (`phone`), email (`email`).
   2. Nếu là `Khách hàng đã đăng nhập` và đã có sổ địa chỉ, hệ thống mặc định chọn địa chỉ mặc định (`addressId`) hoặc cho phép chọn địa chỉ khác từ danh sách, hoặc chuyển sang nhập địa chỉ mới.
   3. Nếu là `Khách vãng lai` hoặc khách đăng nhập chọn nhập mới, người dùng điền chi tiết số nhà/đường (`line1`), phường/xã (`ward`), tỉnh/thành phố (`province`).
   4. Client kiểm tra sơ bộ định dạng và kích hoạt bước yêu cầu báo giá server-side (`UC-CHK-03`).
7. **Luồng thay thế:**
   - **A1 (Khách đăng nhập gửi `addressId`):** Client chỉ gửi `addressId` (không gửi kèm object `address`). Server đối chiếu `addressId` thuộc đúng `user_id` của khách hàng đó rồi mới dựng snapshot địa chỉ.
   - **A2 (Thu thập thông tin hàng cồng kềnh - Dự kiến theo SRS `FR-CHK-03`):** Trong bản đầy đủ SRS, bước này thu thập thêm thông tin tầng, thang máy, kích thước lối vào để tính phụ phí giao lắp.
8. **Luồng ngoại lệ:**
   - **E1 (Thiếu hoặc sai định dạng họ tên / email / số điện thoại):** Server trả `400 INVALID_CONTACT` với thông báo lỗi thân thiện.
   - **E2 (`addressId` không tồn tại / thuộc người khác hoặc gửi đồng thời cả `addressId` và `address`):** Server trả `400 INVALID_ADDRESS`.
   - **E3 (Guest gửi `addressId`):** Server từ chối với `400 INVALID_ADDRESS` vì khách vãng lai không có sổ địa chỉ.

---

### UC-CHK-03: Tính báo giá và phí giao lắp server-side
1. **Mã Use Case:** `UC-CHK-03` | **Tham chiếu SRS:** `FR-CHK-04`, `FR-CHK-05`, `BR-CHK-01`, `BR-SHP-01..02`, `NFR-UX-01` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `POST /api/v1/checkout/quote`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Pricing`, `Inventory`; (Phase sau: `Hệ thống Vận chuyển & Lắp đặt`)
3. **Mục tiêu:** Tính toán và ký xác thực một báo giá ngắn hạn (quote) hoàn toàn ở server gồm snapshot từng SKU, tạm tính, phí giao hàng và tổng cộng trước khi khách hàng cam kết đặt hàng.
4. **Tiền điều kiện:**
   - Có giỏ hàng `ACTIVE` hợp lệ và đã có thông tin liên hệ/địa chỉ từ `UC-CHK-02`.
   - Payload không chứa trường giá/tổng/tồn kho do client tự đặt (`@JsonAnySetter` chặn mọi trường lạ).
5. **Hậu điều kiện:**
   - **Thành công:** Server trả về báo giá đã ký (`quoteId`), mã dấu vân tay giỏ (`cartFingerprint`), danh sách sản phẩm snapshot, `subtotal`, `shippingFee = "50000"`, `total`, `currency = "VND"`, `shippingLabel = "Phí giao hàng demo"`, và thời hạn hiệu lực `expiresAt` (`+5 phút`). Không lộ số tồn kho thô (`on_hand`/`reserved`/`ATP`).
   - **Thất bại:** Không cấp `quoteId`; trả `400` (lỗi dữ liệu đầu vào) hoặc `409` (giỏ rỗng hoặc SKU/giá/tồn không còn hợp lệ).
6. **Luồng chính:**
   1. Client gửi `POST /api/v1/checkout/quote` gồm `{ fullName, phone, email, address | addressId }` kèm JWT hoặc cookie `MG_CART` và header CSRF.
   2. Backend kiểm tra rate limit (`60`/phút/IP), từ chối trường không hợp lệ (`INVALID_REQUEST`), validate thông tin liên hệ và địa chỉ (`UC-CHK-02`).
   3. Backend khóa chia sẻ (`FOR SHARE`) các dòng sản phẩm trong giỏ, kiểm tra lại từng dòng ở thời điểm hiện tại: SKU `ACTIVE`, Product `PUBLISHED`, Category `ACTIVE`, `fulfillment_type = 'stock'` (Demo 01/12), số lượng `1..min(10, maxPerOrder)`, giá hiệu lực khác null, và `ATP >= quantity`.
   4. Backend tính `subtotal`, áp dụng phí giao hàng demo cố định `50.000 VND` (`"Phí giao hàng demo"`), tính `total = subtotal + shippingFee`, tạo `cartFingerprint` và ký token `quoteId` gắn phạm vi (`scope`), `cartId`, `fingerprint`, `shipping` và `expiresAt` (`+5 phút`).
   5. Backend trả `200 OK` (header `Cache-Control: no-store`).
   6. Storefront hiển thị đầy đủ bảng tóm tắt đơn hàng: từng SKU, đơn giá, tạm tính, phí giao hàng được gắn nhãn rõ `"Phí giao hàng demo"`, tổng cộng VND và thời hạn hiệu lực báo giá (`FR-CHK-05`).
7. **Luồng thay thế:**
   - **A1 (Người dùng thay đổi địa chỉ hoặc quay lại sửa giỏ hàng):** Báo giá cũ không còn khớp `cartFingerprint` hoặc thông tin giao mới; hệ thống yêu cầu gọi lại `POST /api/v1/checkout/quote` để lấy `quoteId` mới.
   - **A2 (Báo giá tự động ngoài vùng chuẩn - Dự kiến theo SRS `FR-CHK-12` / `BR-SHP-02`):** Trong SRS đầy đủ, nếu ngoài vùng tính phí tự động, hệ thống chuyển sang luồng yêu cầu báo giá thủ công và không thu tiền cuối cùng trước khi chốt tổng.
8. **Luồng ngoại lệ:**
   - **E1 (Giỏ hàng trống hoặc hết hạn):** Trả `409 CART_EMPTY`.
   - **E2 (SKU ngừng bán, giá không tồn tại, `fulfillment_type != 'stock'`, hoặc `ATP < quantity`):** Trả `409 CHECKOUT_UNAVAILABLE` và thông báo khách hàng kiểm tra lại giỏ hàng.
   - **E3 (Client gửi trường giá/tổng lạ):** Trả `400 INVALID_REQUEST`.

---

### UC-CHK-04: Đặt hàng, chụp snapshot và giữ tồn kho 15 phút
1. **Mã Use Case:** `UC-CHK-04` | **Tham chiếu SRS:** `FR-CHK-07`, `FR-CHK-08`, `FR-CHK-09`, `UC-04`, `BR-INV-01..02`, `BR-CHK-01..02`, `BR-PRC-02`, `BR-ORD-01..02`, `TS-CHK-01..03` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `POST /api/v1/orders`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Inventory`, `Order`, `Payment` (nếu là thanh toán online)
3. **Mục tiêu:** Chuyển đổi nguyên tử giỏ hàng hợp lệ và báo giá còn hạn thành một đơn hàng duy nhất (idempotent), chụp toàn bộ snapshot sản phẩm/giá/địa chỉ và giữ tồn kho `ACTIVE` trong `15 phút` mà không bao giờ gây âm ATP ngay cả khi có nhiều yêu cầu đồng thời tranh chấp SKU cuối cùng.
4. **Tiền điều kiện:**
   - Đã có `quoteId` còn hiệu lực từ `UC-CHK-03`.
   - Khách hàng đã chọn phương thức thanh toán hợp lệ (`COD` hoặc `SIMULATOR`) và tích chọn đồng ý điều khoản (`termsAccepted: true`, không chọn sẵn theo `FR-CHK-09`).
   - Client gửi kèm header `Idempotency-Key` hợp lệ (8..128 ký tự `[A-Za-z0-9._:-]`).
5. **Hậu điều kiện:**
   - **Thành công:**
     - Tạo duy nhất 1 bản ghi `commerce_order` (mã thân thiện `MG-...`), các bản ghi `order_item` snapshot, các bản ghi `inventory_reservation` trạng thái `ACTIVE` với `reservation_expires_at = now + 15 phút`.
     - `inventory_balance.reserved` tăng đúng bằng số lượng đặt, bảo đảm `ATP = on_hand - reserved - blocked >= 0`.
     - Với `COD`: `orderStatus = CONFIRMED`, `paymentStatus = UNPAID`. Với `SIMULATOR`: `orderStatus = PENDING_PAYMENT`, `paymentStatus = PENDING` và tạo `payment_attempt` đầu tiên.
     - Các dòng trong giỏ hàng (`cart_item`) được làm sạch; ghi sự kiện `ORDER_CREATED`.
     - Nếu là Guest, trả `guestAccessToken` **một lần duy nhất** trong response (chỉ lưu dạng SHA-256 hash trong DB).
   - **Thất bại:** Toàn bộ giao dịch DB rollback hoàn toàn; không để lại đơn hàng thiếu item, không giữ tồn mồ côi và không làm mất giỏ hàng hiện tại.
6. **Luồng chính:**
   1. Người dùng kiểm tra tóm tắt đơn, chọn phương thức thanh toán (`COD` hoặc `SIMULATOR`), tích vào ô xác nhận điều khoản mua hàng/đổi trả (`termsAccepted = true`) và nhấn nút đặt hàng (UI vô hiệu hóa nút tránh bấm đúp theo `NFR-UX-04`).
   2. Client gửi `POST /api/v1/orders` với header `Idempotency-Key` và body `{ quoteId, paymentMethod, termsAccepted: true }`.
   3. Backend kiểm tra tính hợp lệ của `Idempotency-Key`, `termsAccepted == true`, `paymentMethod`, và kiểm tra profile `qa`/`demo` nếu chọn `SIMULATOR`.
   4. Backend tính `requestHash` và đặt khóa giao dịch (`pg_advisory_xact_lock`) theo scope người mua để kiểm tra idempotency replay: nếu trùng `(scope, key)` và `requestHash` giống nhau, trả lại đơn đã tạo (`200 OK`).
   5. Backend giải mã và xác thực chữ ký `quoteId`, kiểm tra đúng `scope`, `expiresAt > now`, khớp `cartId` và đối chiếu `cartFingerprint` với trạng thái sản phẩm/giá/số lượng hiện tại trong giỏ (include `UC-CHK-03` re-validation).
   6. Trong cùng giao dịch nguyên tử:
      - Tạo `commerce_order` kèm `shipping_snapshot` JSONB, `subtotal`, `shipping_fee`, `total` từ server, `guest_token_hash` (nếu là Guest), và `reservation_expires_at = now + 15 phút`.
      - Tạo các dòng `order_item` đóng băng `sku_code`, `product_name`, `variant`, `image_url`, `quantity`, `unit_price`, `subtotal`.
      - Gọi `InventoryService.reserve(...)`: sắp xếp SKU theo thứ tự UUID cố định (tránh deadlock), khóa dòng `inventory_balance FOR UPDATE`, kiểm tra `ATP >= quantity`, cộng `reserved += quantity` và tạo `inventory_reservation` (`ACTIVE`).
      - Nếu `paymentMethod == 'SIMULATOR'`, tạo `payment_attempt` khởi tạo trạng thái `PENDING`.
      - Ghi `order_event` loại `ORDER_CREATED` (kèm `termsVersion`, `termsAcceptedAt`) và xóa các dòng `cart_item` của giỏ.
   7. Backend trả `201 Created` (hoặc `200 OK` nếu replay) với `{ orderNumber, orderStatus, paymentStatus, total, currency, reservationExpiresAt, guestAccessToken?, paymentAttempt? }`.
7. **Luồng thay thế:**
   - **A1 (Timeout mạng sau khi server đã commit — Replay cùng `Idempotency-Key`):** Client gửi lại cùng `Idempotency-Key` và nội dung giống hệt; server nhận diện replay và trả `200 OK` với đơn đã tạo, tuyệt đối không tạo `orderNumber` thứ hai hay trừ tồn hai lần (`TS-CHK-02`).
8. **Luồng ngoại lệ:**
   - **E1 (Thiếu hoặc sai định dạng `Idempotency-Key` / chưa đồng ý điều khoản):** Trả `400 IDEMPOTENCY_KEY_REQUIRED` hoặc `400 TERMS_REQUIRED`.
   - **E2 (Tái sử dụng `Idempotency-Key` với nội dung khác):** `requestHash` không khớp -> trả `409 IDEMPOTENCY_CONFLICT`.
   - **E3 (`quoteId` hết hạn hoặc giỏ/giá thay đổi từ lúc lấy báo giá):** Trả `409 QUOTE_EXPIRED` hoặc `409 QUOTE_CHANGED`; yêu cầu tính lại báo giá.
   - **E4 (Tranh chấp SKU cuối cùng khiến một yêu cầu bị thiếu tồn `ATP < quantity`):** `InventoryService` ném `409 STOCK_UNAVAILABLE`; toàn bộ transaction rollback, không tạo đơn một phần (`TS-CHK-01`).
   - **E5 (`SIMULATOR` được gọi ngoài profile `qa`/`demo`):** Trả `400 PAYMENT_METHOD_UNAVAILABLE`.

---

## 4. Đặc tả chi tiết Use Case — Thanh toán (`UC-PAY-01..04`)

### UC-PAY-01: Chọn phương thức COD và xác nhận đơn COD
1. **Mã Use Case:** `UC-PAY-01` | **Tham chiếu SRS:** `FR-PAY-01`, `FR-PAY-11`, `FR-CHK-07`, `DEC-031` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `POST /api/v1/orders` (`paymentMethod: "COD"`)
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** Module `Order`, `Inventory`
3. **Mục tiêu:** Cho phép khách hàng chọn thanh toán khi nhận hàng (COD) và xác nhận đơn ngay mà không cần tạo `payment_attempt` trực tuyến.
4. **Tiền điều kiện:**
   - Đã hoàn tất kiểm tra giỏ hàng, thông tin giao hàng và có `quoteId` hợp lệ (`UC-CHK-01..03`).
   - Phương thức `COD` hợp lệ theo chính sách (Demo 01/12: cho phép mọi đơn demo loại `stock`; SRS đầy đủ sẽ áp giới hạn giá trị/vùng/rủi ro theo `FR-PAY-11` và `Q-10`).
5. **Hậu điều kiện:**
   - **Thành công:** Đơn hàng được tạo với `orderStatus = CONFIRMED`, `paymentStatus = UNPAID`, `paymentMethod = COD`; không tạo bản ghi `payment_attempt`; giữ tồn kho `inventory_reservation` bền vững cho fulfillment (không bị hết hạn theo TTL thanh toán online 15 phút).
   - **Thất bại:** Giao dịch tạo đơn rollback; không giữ tồn và không phát sinh đơn hàng.
6. **Luồng chính:**
   1. Tại bước chọn phương thức thanh toán trên trang Checkout, khách hàng chọn "Thanh toán khi nhận hàng (COD)".
   2. Hệ thống hiển thị tóm tắt tổng tiền thu hộ (`total` VND) và điều kiện giao nhận COD; khách hàng tích đồng ý điều khoản và nhấn xác nhận đặt hàng.
   3. Hệ thống thực thi `UC-CHK-04` (`POST /api/v1/orders` với `paymentMethod = "COD"`).
   4. Server kiểm tra giỏ, tạo snapshot đơn hàng và giữ tồn trong một transaction nguyên tử.
   5. Server gán trực tiếp `orderStatus = CONFIRMED` và `paymentStatus = UNPAID`, bỏ qua bước tạo `payment_attempt` online.
   6. Server trả về thông tin xác nhận đơn (`orderNumber`, `CONFIRMED`, `UNPAID`, `guestAccessToken?`) và trang xác nhận hiển thị hướng dẫn theo dõi đơn.
7. **Luồng thay thế:**
   - **A1 (Khách truy cập lại / retry `POST /api/v1/orders` với cùng `Idempotency-Key`):** Trả lại trạng thái đơn COD đã xác nhận (`200 OK`) mà không nhân đôi đơn hay giữ tồn lại.
   - **A2 (Khách thử gọi tạo payment attempt online cho đơn COD):** Server từ chối vì hợp đồng quy định đơn COD không có `payment_attempt` online.
8. **Luồng ngoại lệ:**
   - **E1 (Hết tồn / đổi giá lúc xác nhận):** Trả `409 STOCK_UNAVAILABLE` hoặc `409 QUOTE_CHANGED`; đơn COD không được tạo.
   - **E2 (Chính sách hết hạn COD — Phát hiện P0 cần xử lý):** Trong bản code hiện tại `OrderService.java:59,67`, điều kiện hết hạn đang quét cả `order_status = 'CONFIRMED'` khi `payment_status <> 'PAID'`, dẫn tới nguy cơ hủy nhầm đơn COD sau 15 phút. Đã báo cáo lỗi P0 cho Codex khắc phục.

---

### UC-PAY-02: Chọn Thanh toán online mô phỏng và tạo payment attempt
1. **Mã Use Case:** `UC-PAY-02` | **Tham chiếu SRS:** `FR-PAY-01`, `FR-PAY-02`, `UC-05`, `BR-PAY-01`, `BR-PAY-03` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `POST /api/v1/orders` (`paymentMethod: "SIMULATOR"`) & `POST /api/v1/orders/{orderNumber}/payments`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập`
   - **Phụ:** `Hệ thống thanh toán mô phỏng` (PSP Simulator), Module `Payment`, `Order`
3. **Mục tiêu:** Khởi tạo một lần thử thanh toán (`payment_attempt`) độc lập, có `idempotency_key`, `provider_reference` duy nhất, số tiền server-side chính xác và chữ ký mô phỏng để người dùng thực hiện thanh toán qua cổng mô phỏng.
4. **Tiền điều kiện:**
   - Môi trường đang bật profile `qa` hoặc `demo` (hỗ trợ `SIMULATOR`).
   - Với attempt đầu tiên: tạo nguyên tử trong `UC-CHK-04` (`POST /api/v1/orders` với `paymentMethod = "SIMULATOR"`).
   - Với attempt mới (thử lại): đơn hàng tồn tại, thuộc quyền sở hữu người gọi, đang ở trạng thái chưa thanh toán và chưa hết hạn giữ tồn (`reservation_expires_at > now`).
5. **Hậu điều kiện:**
   - **Thành công:** Tạo bản ghi `payment_attempt` với `status = PENDING`, `amount = order.total`, `currency = "VND"`, `provider_reference` duy nhất và `expires_at`; trả về dữ liệu mô phỏng (gồm `simulationToken` đã ký ở môi trường `qa`/`demo`) để chuyển sang bước xác nhận ở cổng mô phỏng.
   - **Thất bại:** Không tạo `payment_attempt` trùng; trả mã lỗi hợp lệ (`400`, `404`, `409`).
6. **Luồng chính:**
   1. Khách hàng chọn phương thức "Thanh toán online mô phỏng (`SIMULATOR`)" và nhấn đặt hàng (hoặc nhấn "Thanh toán" trên đơn `PENDING_PAYMENT`).
   2. Nếu là đơn mới, `UC-CHK-04` tạo `commerce_order` (`PENDING_PAYMENT` / `PENDING`) và gọi `PaymentService` tạo `payment_attempt` đầu tiên với `Idempotency-Key` chuẩn.
   3. Nếu là yêu cầu tạo attempt tiếp theo qua `POST /api/v1/orders/{orderNumber}/payments`, backend xác thực quyền sở hữu (JWT hoặc `X-Guest-Order-Token`), kiểm tra `Idempotency-Key` và điều kiện đơn chưa `PAID`/`EXPIRED`.
   4. Backend sinh `provider_reference` duy nhất, khóa `amount` đúng bằng `commerce_order.total` (`VND`), đặt `status = PENDING`, `expires_at` không vượt quá `reservation_expires_at`, và sinh `simulationToken` ký bởi server (`attemptId:orderId:amount:currency:expiry`).
   5. Hệ thống trả thông tin `paymentAttempt` (tuyệt đối không lưu/nhận dữ liệu thẻ PAN/CVV theo `BR-PAY-03`).
   6. Storefront hiển thị giao diện thanh toán mô phỏng (các lựa chọn giả lập: Thành công / Thất bại / Hủy) cùng thông tin thời hạn giữ tồn 15 phút.
7. **Luồng thay thế:**
   - **A1 (Replay cùng `(order, Idempotency-Key)`):** Server trả lại đúng `payment_attempt` đã tạo trước đó, không tạo thêm attempt trùng (`BR-PAY-01`).
8. **Luồng ngoại lệ:**
   - **E1 (Profile không phải `qa`/`demo`):** Trả `400 PAYMENT_METHOD_UNAVAILABLE`.
   - **E2 (Đơn không tồn tại hoặc không thuộc sở hữu):** Trả `404 ORDER_NOT_FOUND` (chống IDOR).
   - **E3 (Đơn đã `PAID` hoặc `EXPIRED` hoặc đã chọn `COD`):** Trả `409` từ chối tạo attempt mới.

---

### UC-PAY-03: Xử lý callback / webhook mô phỏng đã ký (Idempotent)
1. **Mã Use Case:** `UC-PAY-03` | **Tham chiếu SRS:** `FR-PAY-03`, `FR-PAY-04`, `FR-PAY-05`, `FR-PAY-06`, `UC-05`, `BR-PAY-02`, `BR-INV-03`, `TS-PAY-01..04` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `POST /api/v1/demo/payments/{attemptId}/events`
2. **Actor:**
   - **Chính:** `Hệ thống thanh toán mô phỏng` (hoặc trình mô phỏng QA/Demo gửi sự kiện)
   - **Phụ:** `Khách vãng lai` / `Khách hàng đã đăng nhập` (xem kết quả từ server), Module `Payment`, `Order`, `Inventory`
3. **Mục tiêu:** Tiếp nhận và xác thực sự kiện kết quả thanh toán (`SUCCEEDED`, `FAILED`, `CANCELLED`) một cách an toàn, idempotent, chống giả mạo từ query string trình duyệt và tuần tự hóa với cơ chế hết hạn giữ tồn.
4. **Tiền điều kiện:**
   - Ứng dụng chạy ở profile `qa` hoặc `demo`.
   - Tồn tại `payment_attempt` và sự kiện gửi lên kèm `providerEventId`, `eventType`, chữ ký/token mô phỏng (`simulationToken`), số tiền và đơn vị tiền tệ.
5. **Hậu điều kiện:**
   - **Thành công (`SUCCEEDED` hợp lệ):** `payment_event` được ghi nhận duy nhất theo `provider_event_id`; `payment_attempt.status = SUCCEEDED`; `commerce_order` chuyển sang `orderStatus = CONFIRMED`, `paymentStatus = PAID`; `inventory_reservation` chuyển `ACTIVE -> CONSUMED` (trừ thực `on_hand` và `reserved`). Gửi lặp lại cùng `provider_event_id` trả thành công no-op, không trừ tồn hay ghi nhận thanh toán hai lần.
   - **Thất bại (`FAILED`/`CANCELLED` hoặc sai chữ ký/số tiền):** Không xác nhận đơn; nếu chữ ký sai hoặc sai số tiền/tiền tệ thì từ chối chuyển trạng thái `PAID`.
6. **Luồng chính:**
   1. Người dùng kích hoạt hành động giả lập kết quả trên giao diện cổng thanh toán mô phỏng (hoặc công cụ kiểm thử gửi request).
   2. `Hệ thống thanh toán mô phỏng` gửi `POST /api/v1/demo/payments/{attemptId}/events` mang theo `providerEventId`, `eventType` (`SUCCEEDED` | `FAILED` | `CANCELLED`), `amount`, `currency`, `simulationToken` (và thông tin sở hữu `JWT`/`X-Guest-Order-Token` trong Demo).
   3. Backend xác thực chữ ký `simulationToken` và tính hợp lệ của `attemptId` (từ chối nếu giả mạo/sai chữ ký).
   4. Backend kiểm tra deduplication theo `provider_event_id`: nếu sự kiện đã được xử lý trước đó, trả về trạng thái đơn hiện tại (idempotent no-op, `TS-PAY-03`).
   5. Trong transaction có khóa bi quan (`FOR UPDATE` trên `commerce_order` và `payment_attempt`) để tuần tự hóa với job hết hạn (`BR-INV-03`):
      - Nếu `eventType == SUCCEEDED`: đối chiếu khớp `orderId`, `amount == attempt.amount` (`order.total`) và `currency == "VND"` (`FR-PAY-05`); kiểm tra đơn và giữ tồn chưa `EXPIRED`/`RELEASED`.
      - Gọi `InventoryService.consume(orderId)` để chuyển giữ tồn `ACTIVE -> CONSUMED` và giảm `on_hand`, `reserved`.
      - Cập nhật `payment_attempt.status = SUCCEEDED`, `commerce_order.payment_status = PAID`, `commerce_order.order_status = CONFIRMED` và ghi `payment_event` + `order_event`.
   6. Trang kết quả thanh toán của trình duyệt luôn truy vấn lại `GET /api/v1/orders/{orderNumber}` từ server để hiển thị kết quả xác thực, không bao giờ tin tham số URL redirect (`FR-PAY-06`, `TS-PAY-01`).
7. **Luồng thay thế:**
   - **A1 (Nhận sự kiện `provider_event_id` trùng lặp 2..N lần):** Backend ghi nhận event đã xử lý và trả `200 OK` cùng snapshot đơn hiện tại mà không thực hiện bất kỳ chuyển trạng thái hay trừ kho nào thêm (`TS-PAY-03`).
   - **A2 (Khách đóng trình duyệt trước khi redirect về):** Sự kiện mô phỏng/webhook đã ký vẫn hoàn tất trạng thái `CONFIRMED`/`PAID` ở server; khi khách tra cứu lại đơn sẽ thấy đúng trạng thái đã thanh toán.
8. **Luồng ngoại lệ:**
   - **E1 (Sai chữ ký `simulationToken` hoặc chỉnh sửa query string trình duyệt):** Từ chối cập nhật `PAID`, trả lỗi xác thực (`TS-PAY-01`, `TS-PAY-02`).
   - **E2 (Sai số tiền `amount` hoặc `currency != "VND"`):** Từ chối đánh dấu `PAID`, ghi nhận ngoại lệ/cảnh báo đối chiếu (`FR-PAY-05`, `TS-PAY-04`).
   - **E3 (Sự kiện `SUCCEEDED` đến muộn sau khi đơn/giữ tồn đã `EXPIRED`/`RELEASED`):** `InventoryService.consume` chặn vì giữ tồn không còn `ACTIVE`/đã quá hạn (`409 RESERVATION_EXPIRED`); tuyệt đối không tái chiếm hay làm âm ATP (`DEC-031`, `BR-INV-03`). Trong thiết kế production SRS, trường hợp tiền thật đã thu muộn sẽ đưa vào hàng đợi xử lý ngoại lệ / hoàn tiền của Tài chính.

---

### UC-PAY-04: Thử lại thanh toán, xử lý thất bại/hủy thanh toán và hết hạn giữ tồn 15 phút
1. **Mã Use Case:** `UC-PAY-04` | **Tham chiếu SRS:** `FR-PAY-02`, `FR-PAY-05`, `FR-CHK-10`, `BR-INV-02..03`, `BR-PAY-01`, `DEC-031` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `POST /api/v1/orders/{orderNumber}/payments`, `POST /api/v1/demo/payments/{attemptId}/events`, và tác vụ `OrderService.expireReservations()` / `expireLocked()`
2. **Actor:**
   - **Chính:** `Khách vãng lai`, `Khách hàng đã đăng nhập` (thử lại/hủy), Hệ thống hẹn giờ / Scheduler (hết hạn giữ tồn)
   - **Phụ:** `Hệ thống thanh toán mô phỏng`, Module `Order`, `Payment`, `Inventory`
3. **Mục tiêu:** Xử lý an toàn các kịch bản thanh toán không thành công (`FAILED`, `CANCELLED`), cho phép khách thử lại thanh toán hợp lệ bằng attempt mới trong thời hạn giữ tồn 15 phút, và giải phóng tồn kho đúng một lần khi giữ tồn hết hạn.
4. **Tiền điều kiện:**
   - Tồn tại đơn hàng `PENDING_PAYMENT` với `inventory_reservation` được tạo kèm `reservation_expires_at` (`15 phút`).
5. **Hậu điều kiện:**
   - **Thành công (Thử lại):** Attempt cũ giữ nguyên lịch sử (`FAILED`/`CANCELLED`), attempt mới được tạo với `provider_reference` riêng; nếu thanh toán thành công, đơn chuyển `CONFIRMED`/`PAID`.
   - **Thành công (Hết hạn giữ tồn):** `inventory_reservation` chuyển `ACTIVE -> EXPIRED` (giải phóng đúng một lần: `reserved -= qty`, `on_hand` giữ nguyên), `payment_attempt` đang `PENDING` chuyển `EXPIRED`, `commerce_order` chuyển `orderStatus = EXPIRED`, `paymentStatus = CANCELLED` (nếu đang `PENDING`), ghi sự kiện `RESERVATION_EXPIRED`.
   - **Thất bại:** Nếu hết hạn đồng thời với thao tác retry/webhook, cơ chế khóa đảm bảo chỉ một luồng thắng và không giải phóng tồn hai lần.
6. **Luồng chính (Kịch bản A — Thất bại/Hủy và Thử lại thanh toán trong 15 phút):**
   1. Trên cổng mô phỏng, khách chọn "Hủy" (`CANCELLED`) hoặc "Thất bại" (`FAILED`); `UC-PAY-03` cập nhật `payment_attempt.status = CANCELLED/FAILED` và `commerce_order.payment_status = CANCELLED/FAILED`, trong khi `order_status` vẫn là `PENDING_PAYMENT`.
   2. Trên trang chi tiết đơn hàng, hệ thống hiển thị trạng thái thanh toán thất bại/hủy kèm thông tin thời hạn giữ tồn và nút "Thử lại thanh toán".
   3. Khách nhấn "Thử lại thanh toán"; client sinh `Idempotency-Key` mới và gọi `POST /api/v1/orders/{orderNumber}/payments`.
   4. Backend khóa đơn hàng, kiểm tra quyền sở hữu, kiểm tra `paymentStatus != PAID` và `reservation_expires_at > now`, không cho phép đơn COD thực hiện.
   5. Backend tạo `payment_attempt` mới (`provider_reference` mới), không ghi đè attempt cũ (`FR-PAY-02`).
   6. Khách hoàn tất thanh toán ở attempt mới thông qua `UC-PAY-03` -> đơn chuyển `CONFIRMED` / `PAID`.
7. **Luồng thay thế (Kịch bản B — Hết hạn giữ tồn 15 phút):**
   - **A1 (Hết hạn tự động bởi tác vụ nền hoặc kiểm tra khi đọc `expireLocked`):**
     1. Khi `clock.instant() >= reservation_expires_at` đối với đơn `PENDING_PAYMENT` mà `payment_status != 'PAID'`:
     2. Scheduler (`OrderService.expireReservations` dùng `FOR UPDATE SKIP LOCKED`) hoặc thao tác đọc/lấy đơn khóa dòng `commerce_order` và gọi `InventoryService.release(orderId)`.
     3. `InventoryService.release` kiểm tra các dòng giữ tồn `ACTIVE`, trừ `inventory_balance.reserved -= quantity` (không đổi `on_hand`), đánh dấu `inventory_reservation.status = 'EXPIRED'`.
     4. Server cập nhật `payment_attempt` đang `PENDING` sang `EXPIRED`, `commerce_order.order_status = 'EXPIRED'`, `payment_status = 'CANCELLED'` (nếu đang `PENDING`), và ghi `order_event` `RESERVATION_EXPIRED`.
     5. Giao diện thông báo đơn hàng đã hết hạn giữ chỗ và hướng dẫn khách đặt lại đơn mới từ Catalog/Cart nếu vẫn có nhu cầu.
8. **Luồng ngoại lệ:**
   - **E1 (Khách nhấn Thử lại đúng lúc giữ tồn vừa quá 15 phút):** Server phát hiện `reservation_expires_at <= now`, chạy `expireLocked`, giải phóng giữ tồn và từ chối tạo attempt mới (`409 ORDER_EXPIRED`).
   - **E2 (Tác vụ hết hạn chạy lặp lại hoặc chạy song song với callback `SUCCEEDED`):** Khóa `FOR UPDATE` trên `commerce_order` và `inventory_balance` đảm bảo giải phóng chỉ chạy tối đa 1 lần cho các giữ tồn `ACTIVE`; nếu callback đã `CONSUMED` trước thì job hết hạn bỏ qua; nếu hết hạn đã `EXPIRED` trước thì callback muộn bị từ chối.

---

## 5. Đặc tả chi tiết Use Case — Quản lý đơn hàng (`UC-ORD-01..03`)

### UC-ORD-01: Xem danh sách lịch sử đơn hàng của khách hàng đã đăng nhập
1. **Mã Use Case:** `UC-ORD-01` | **Tham chiếu SRS:** `FR-ORD-01`, `NFR-SEC-06`, `NFR-PERF-02`, `DEC-039` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `GET /api/v1/orders`
2. **Actor:**
   - **Chính:** `Khách hàng đã đăng nhập` (Authenticated Customer)
   - **Phụ:** Module `Order`, `Inventory` (khi đồng bộ hết hạn lazy)
3. **Mục tiêu:** Cho phép khách hàng đã đăng nhập xem danh sách các đơn hàng của riêng mình theo phân trang từ mới nhất đến cũ nhất với trạng thái cập nhật chính xác.
4. **Tiền điều kiện:**
   - Người dùng đã đăng nhập và gửi kèm Bearer JWT hợp lệ.
   - Tham số phân trang hợp lệ (`page >= 1`, `size` trong `1..50`).
5. **Hậu điều kiện:**
   - **Thành công:** Trả về trang lịch sử đơn hàng (`items`, `page`, `size`, `total`) chỉ thuộc `customer_id` của người gọi; mọi đơn quá hạn giữ tồn chưa thanh toán được đồng bộ trạng thái `EXPIRED` trước khi hiển thị.
   - **Thất bại:** Nếu người gọi chưa đăng nhập (Guest) trả `401 UNAUTHENTICATED`; sai tham số phân trang trả `400 INVALID_QUERY`.
6. **Luồng chính:**
   1. Khách hàng truy cập mục "Đơn hàng của tôi" (`/account/orders` -> `/orders`).
   2. Client gửi `GET /api/v1/orders?page=1&size=20` kèm Bearer JWT.
   3. Backend kiểm tra JWT (nếu không có `customer`, trả `401 UNAUTHENTICATED`).
   4. Backend validate `page >= 1` và `1 <= size <= 50`.
   5. Backend truy vấn danh sách `commerce_order` của đúng `customer_id`, sắp xếp theo `created_at DESC, id DESC`, khóa bản ghi cần cập nhật nếu quá hạn giữ tồn (`expireLocked`) để đảm bảo trạng thái hiển thị phản ánh đúng thực tế.
   6. Backend dựng danh sách `Order` snapshot kèm 6 chiều trạng thái độc lập, trả `200 OK` (`Cache-Control: no-store`).
   7. Storefront hiển thị danh sách đơn hàng với mã đơn (`orderNumber`), ngày tạo, tổng tiền VND, nhãn trạng thái dễ hiểu cho khách hàng và liên kết mở chi tiết từng đơn (`UC-ORD-02`).
7. **Luồng thay thế:**
   - **A1 (Khách hàng chưa có đơn hàng nào):** Trả `items: []`, `total: 0`; giao diện hiển thị trạng thái rỗng kèm CTA khám phá sản phẩm.
8. **Luồng ngoại lệ:**
   - **E1 (Khách vãng lai gọi `GET /api/v1/orders`):** Trả `401 UNAUTHENTICATED` (`Guest` chỉ được tra cứu đơn lẻ bằng `UC-ORD-03`).
   - **E2 (`page < 1` hoặc `size` ngoài khoảng `1..50`):** Trả `400 INVALID_QUERY`.

---

### UC-ORD-02: Xem chi tiết đơn hàng và trạng thái 6 chiều
1. **Mã Use Case:** `UC-ORD-02` | **Tham chiếu SRS:** `FR-ORD-01`, `Mục 3.7`, `BR-PRC-02`, `BR-CHK-02`, `NFR-SEC-06`, `TS-SEC-01` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `GET /api/v1/orders/{orderNumber}`
2. **Actor:**
   - **Chính:** `Khách hàng đã đăng nhập` (hoặc được bao gồm từ `UC-ORD-03` cho Khách vãng lai)
   - **Phụ:** Module `Order`, `Payment`, `Inventory`
3. **Mục tiêu:** Hiển thị toàn bộ thông tin snapshot bất biến của một đơn hàng (sản phẩm, giá tại thời điểm mua, địa chỉ giao snapshot, thông tin lần thanh toán gần nhất) và đầy đủ **6 chiều trạng thái độc lập** đúng với chủ sở hữu đơn hàng.
4. **Tiền điều kiện:**
   - Tồn tại đơn hàng có `orderNumber` hợp lệ.
   - Người gọi là `Khách hàng đã đăng nhập` sở hữu đơn hàng đó (`order.customer_id == jwt.sub`), hoặc đi qua luồng xác thực token khách của `UC-ORD-03`.
5. **Hậu điều kiện:**
   - **Thành công:** Trả về chi tiết đơn hàng nguyên bản từ `commerce_order` và `order_item` snapshot (không bao giờ dựng lại từ giá catalog hay sổ địa chỉ hiện tại), cùng 6 trạng thái độc lập và `paymentAttempt` mới nhất.
   - **Thất bại:** Nếu đơn không tồn tại hoặc không thuộc quyền sở hữu người gọi, trả đồng nhất `404 ORDER_NOT_FOUND` (không tiết lộ đơn của người khác có tồn tại hay không).
6. **Luồng chính:**
   1. Khách hàng chọn một đơn từ lịch sử đơn (`UC-ORD-01`) hoặc được chuyển hướng về trang chi tiết đơn sau Checkout/Thanh toán.
   2. Client gửi `GET /api/v1/orders/{orderNumber}` kèm Bearer JWT (hoặc `X-Guest-Order-Token` trong `UC-ORD-03`).
   3. Backend tìm `commerce_order` theo `orderNumber` (`FOR UPDATE`), sau đó kiểm tra quyền sở hữu (`OrderService.authorize`): với đơn có `customer_id`, bắt buộc khớp `jwt.sub`.
   4. Backend kiểm tra lazy hết hạn giữ tồn (`expireLocked`): nếu đã quá `reservation_expires_at` mà chưa `PAID`, giải phóng tồn và cập nhật trạng thái `EXPIRED` ngay trước khi trả dữ liệu.
   5. Backend truy vấn các dòng `order_item` snapshot, `shipping_snapshot` JSONB, `payment_attempt` gần nhất (kèm `simulationToken` nếu `PENDING` và đang bật profile `qa`/`demo`) và 6 chiều trạng thái:
      - `orderStatus`: `PENDING_PAYMENT` | `CONFIRMED` | `EXPIRED`
      - `paymentStatus`: `UNPAID` | `PENDING` | `PAID` | `FAILED` | `CANCELLED`
      - `fulfillmentStatus`: `UNFULFILLED` (Demo 01/12)
      - `installationStatus`: `NOT_REQUIRED` (Demo 01/12)
      - `returnStatus`: `NONE` (Demo 01/12)
      - `refundStatus`: `NONE` (Demo 01/12)
   6. Storefront trình bày 6 chiều trạng thái bằng ngôn ngữ thân thiện cho khách hàng, hiển thị snapshot sản phẩm/giá/địa chỉ, thời hạn giữ tồn (nếu đang chờ thanh toán) và hành động phù hợp (như Thử lại thanh toán nếu đang `PENDING_PAYMENT` chưa hết hạn).
7. **Luồng thay thế:**
   - **A1 (Sản phẩm trong Catalog đổi giá hoặc khách đổi sổ địa chỉ sau khi đặt):** Chi tiết đơn hàng vẫn hiển thị đúng giá và địa chỉ đã chụp tại thời điểm đặt hàng (`BR-PRC-02`, `BR-CHK-02`).
8. **Luồng ngoại lệ:**
   - **E1 (Khách hàng A truy cập `orderNumber` của Khách hàng B hoặc mã đơn không tồn tại):** Server trả đồng nhất `404 ORDER_NOT_FOUND` để chống rò rỉ thông tin/IDOR (`NFR-SEC-06`, `TS-SEC-01`).

---

### UC-ORD-03: Tra cứu đơn hàng của Khách vãng lai qua token truy cập
1. **Mã Use Case:** `UC-ORD-03` | **Tham chiếu SRS:** `FR-CHK-01`, `FR-ORD-01`, `BR-ORD-01`, `NFR-SEC-06` | **Trạng thái:** `Đang phát triển cho Demo 01/12 (Issue #2)` | **Endpoint:** `GET /api/v1/orders/{orderNumber}` (header `X-Guest-Order-Token`)
2. **Actor:**
   - **Chính:** `Khách vãng lai` (Guest)
   - **Phụ:** Module `Order`
3. **Mục tiêu:** Cho phép khách vãng lai đã đặt hàng không cần tài khoản vẫn có thể xem chi tiết và theo dõi 6 chiều trạng thái đơn hàng của mình thông qua mã đơn `orderNumber` kết hợp token bí mật `guestAccessToken` được cấp một lần khi tạo đơn.
4. **Tiền điều kiện:**
   - Đơn hàng được tạo ở chế độ Guest (`customer_id IS NULL`) có lưu `guest_token_hash` (SHA-256).
   - Khách vãng lai nắm giữ `orderNumber` và chuỗi `guestAccessToken` hợp lệ.
5. **Hậu điều kiện:**
   - **Thành công:** Hiển thị chi tiết đơn hàng & trạng thái 6 chiều (`include UC-ORD-02`) và cho phép thực hiện các thao tác tiếp theo trên đơn (như thử lại thanh toán mô phỏng nếu còn hạn).
   - **Thất bại:** Nếu thiếu token, sai định dạng, sai token hoặc truy vấn đơn của tài khoản/người khác, trả đồng nhất `404 ORDER_NOT_FOUND`.
6. **Luồng chính:**
   1. Khi tạo đơn Guest thành công ở `UC-CHK-04`, client nhận `guestAccessToken` (trả về duy nhất 1 lần) và lưu an toàn trong session/trạng thái trang tra cứu hoặc liên kết tra cứu của khách.
   2. Khách mở trang theo dõi đơn hàng Guest hoặc nhập `orderNumber` + `guestAccessToken`.
   3. Client gửi `GET /api/v1/orders/{orderNumber}` với header `X-Guest-Order-Token: <guestAccessToken>`.
   4. Backend tìm đơn hàng theo `orderNumber`, kiểm tra đơn thuộc loại Guest (`customer_id IS NULL`), kiểm tra định dạng token, tính `sha256(guestAccessToken)` và so khớp với `commerce_order.guest_token_hash`.
   5. Khi khớp, backend thực thi luồng hiển thị chi tiết đơn & 6 chiều trạng thái (`include UC-ORD-02` bước 4–6), không trả lại `guestAccessToken` thô trong response đọc lại.
   6. Storefront hiển thị đầy đủ trạng thái 6 chiều và snapshot đơn hàng cho khách vãng lai.
7. **Luồng thay thế:**
   - **A1 (Khách vãng lai thực hiện thử lại thanh toán / gửi sự kiện mô phỏng):** Client gửi kèm cùng `X-Guest-Order-Token` lên `POST /api/v1/orders/{orderNumber}/payments` hoặc `POST /api/v1/demo/payments/{attemptId}/events` để xác thực quyền sở hữu đơn Guest.
8. **Luồng ngoại lệ:**
   - **E1 (Thiếu `X-Guest-Order-Token` hoặc token sai / giả mạo):** Trả đồng nhất `404 ORDER_NOT_FOUND` (không trả `401` hay `403` để tránh lộ việc `orderNumber` có tồn tại).
   - **E2 (Dùng `X-Guest-Order-Token` để truy vấn đơn của khách hàng đã đăng nhập `customer_id != NULL`):** `OrderService.authorize` từ chối và trả `404 ORDER_NOT_FOUND`.

---

## 6. Quy tắc nghiệp vụ, Tiêu chí nghiệm thu & Phụ thuộc

### 6.1 Truy vết Quy tắc nghiệp vụ cốt lõi (SRS Mục 4.1)
- **Định giá & Snapshot:** `BR-PRC-01`, `BR-PRC-02`, `BR-CAR-01`, `BR-CHK-01`, `BR-CHK-02` — Giỏ hàng không khóa giá; tổng tiền server là nguồn sự thật duy nhất; đơn hàng đóng băng `order_item` và `shipping_snapshot`.
- **Tồn kho & Giữ tồn:** `BR-INV-01`, `BR-INV-02`, `BR-INV-03` — `ATP = on_hand - reserved - blocked >= 0`; giữ tồn chỉ phát sinh lúc đặt hàng và có TTL (15 phút); giải phóng tồn khi hết hạn và xác nhận thanh toán phải tuần tự hóa bằng khóa DB.
- **Thanh toán & Đơn hàng:** `BR-PAY-01`, `BR-PAY-02`, `BR-PAY-03`, `BR-ORD-01`, `BR-ORD-02` — Mỗi `payment_attempt` có `idempotency_key` & `provider_reference` duy nhất; chỉ sự kiện đã xác thực chữ ký và khớp số tiền/tiền tệ/đơn mới đánh dấu `PAID`; không lưu CVV/PAN; không xóa cứng đơn/thanh toán/audit; `orderNumber` không lộ tổng số lượng đơn.
- **Phân tách 6 chiều trạng thái (SRS Mục 3.7):** `order_status`, `payment_status`, `fulfillment_status`, `installation_status`, `return_status`, `refund_status` độc lập tuyệt đối.

### 6.2 Tiêu chí nghiệm thu trọng yếu (Mapping với SRS `TS-*` & Contract)
1. **Giỏ hàng (`TS-CAR-01`, `MG015_CART_ACCEPTANCE`):** Khách vãng lai và khách đăng nhập thao tác đầy đủ CRUD; merge khi đăng nhập idempotent, không vượt 10/dòng và 50 dòng phân biệt; client gửi trường giá bị từ chối `400`; tồn kho không bị trừ khi thao tác giỏ.
2. **Checkout & Cạnh tranh (`TS-CHK-01..03`):**
   - N request đồng thời đặt SKU cuối cùng chỉ xác nhận tối đa đúng ATP khả dụng, các request còn lại trả `409 STOCK_UNAVAILABLE` (`ATP >= 0`).
   - Lỗi giữa transaction không để lại `commerce_order` hoặc `inventory_reservation` mồ côi.
   - Gửi lại `POST /api/v1/orders` với cùng `Idempotency-Key` và body y hệt trả `200 OK` cùng `orderNumber` cũ; dùng lại `Idempotency-Key` với body khác trả `409 IDEMPOTENCY_CONFLICT`.
   - `quoteId` hết hạn sau 5 phút hoặc giỏ/giá thay đổi trả `409 QUOTE_EXPIRED` / `QUOTE_CHANGED`.
3. **Thanh toán & Hết hạn (`TS-PAY-01..04`):**
   - Sửa query string trên trình duyệt không làm đổi trạng thái thanh toán.
   - Sự kiện mô phỏng sai chữ ký, sai số tiền hoặc sai tiền tệ bị từ chối, không đánh dấu `PAID`.
   - Gửi lặp cùng `provider_event_id` 100 lần chỉ chuyển `CONFIRMED`/`PAID` và trừ tồn `CONSUMED` đúng 1 lần.
   - Hết hạn giữ tồn 15 phút giải phóng `reserved` đúng 1 lần; sự kiện thanh toán đến muộn sau khi đã `EXPIRED` không được tái chiếm hay trừ âm tồn.
4. **Đơn hàng & Bảo mật (`TS-SEC-01`):**
   - Khách vãng lai gọi `GET /api/v1/orders` nhận `401`; dùng sai/thiếu `X-Guest-Order-Token` hoặc khách A đọc đơn khách B đều nhận `404 ORDER_NOT_FOUND` đồng nhất.
   - UI vô hiệu hóa nút đặt hàng khi đang gửi request, chống bấm đúp (`NFR-UX-04`).

---

## 7. Phụ thuộc, Ảnh hưởng API/Dữ liệu & Phát hiện kiến trúc cần xử lý

### 7.1 Ảnh hưởng API & Dữ liệu
- **Bảng hiện hữu (`V1`–`V4`):** `app_user`, `address` (`V1`); `category`, `product`, `sku`, `sku_price`, `warehouse`, `inventory_balance` (`V2` + `V3` demo); `cart`, `cart_item` (`V4`).
- **Bảng mới cho Issue #2 (`V5` theo `DEMO_CHECKOUT_ORDER_PAYMENT_ERD.md`):** `commerce_order`, `order_item`, `payment_attempt`, `payment_event`, `inventory_reservation`, `order_event`.
- **Cookie `MG_CART`:** Đã được cấu hình `Path=/api/v1` trong `CartController.java`, cho phép dùng chung cho `/api/v1/cart/**`, `/api/v1/checkout/quote` và `/api/v1/orders`.
- **Use Case dự kiến theo SRS (Phase sau — chưa nằm trong Issue #2):**
  - *Giỏ hàng:* Áp dụng/gỡ voucher (`FR-CAR-05`), Ước tính phí giao lắp (`FR-CAR-06`), Cảnh báo split shipment (`FR-CAR-07`), Chuyển Wishlist (`FR-CAR-08`), Nhắc giỏ bỏ quên theo consent (`FR-CAR-10`).
  - *Checkout & Thanh toán:* Thông tin hàng cồng kềnh (`FR-CHK-03`), Xuất hóa đơn VAT (`FR-CHK-06`), CSKH tạo đơn hỗ trợ (`FR-CHK-11`), Báo giá giao lắp thủ công (`FR-CHK-12`), PSP thật & Webhook chữ ký đối tác (`FR-PAY-03`), Hoàn tiền & Maker-Checker (`FR-PAY-08..09`), Đối soát Settlement (`FR-PAY-07`, `UC-12`).
  - *Đơn hàng & Hậu mãi:* Hủy đơn trước fulfillment (`UC-07`, `FR-ORD-05`), Split order (`FR-ORD-03`), Giao vận & Lắp đặt (`UC-06`, `FR-FUL-03..10`), Đổi trả/Bảo hành (`UC-08`, `FR-AFT-01..12`), Đánh giá sản phẩm (`FR-REV-01..07`), Admin Portal RBAC/MFA/Audit (`UC-09..11`).

### 7.2 Phát hiện đối chiếu mã nguồn & Hợp đồng (Báo cáo Antigravity Lead / Handoff Codex)
1. **COD bị hết hạn sau 15 phút trong `OrderService.java` (Cảnh báo nghiệp vụ `DEC-031` — P0):**
   - Trong `OrderService.expireLocked()` (dòng 59) và `expireReservations()` (dòng 67), điều kiện hết hạn chọn cả `CONFIRMED` với `payment_status <> 'PAID'` và `reservation_expires_at <= now()`. Hệ quả là đơn **COD** (`CONFIRMED` / `UNPAID`) cũng sẽ tự động chuyển thành `EXPIRED` và giải phóng tồn kho sau 15 phút.
2. **Độ vênh giữa `CartService` và `CheckoutService` đối với SKU `made_to_order`:**
   - `CartService` (dòng 109, 116) cho phép `MADE_TO_ORDER` ở trạng thái sẵn sàng (`canCheckout = true`), nhưng `CheckoutService.items()` (dòng 100) chặn mọi SKU có `fulfillment_type != 'stock'` bằng lỗi `409 CHECKOUT_UNAVAILABLE` trong phạm vi Demo 01/12.
3. **Trạng thái giỏ sau đặt hàng (`V4` vs `MG015_CART_REQUIREMENTS.md`):**
   - Ràng buộc `CHECK` trong `V4__cart_foundation.sql` chỉ có `ACTIVE`, `MERGED`, `EXPIRED` (không có `CONVERTED`), nên `CheckoutService.create()` xóa các dòng `cart_item` trực tiếp thay vì chuyển trạng thái giỏ sang `CONVERTED`.

---

## 8. Quyết định cần Product Owner phê duyệt (Open Governance Gates)

Trước khi chuyển từ bản Demo 01/12 sang giai đoạn phát triển Production theo SRS v1.0, Product Owner và các bên liên quan cần phê duyệt các điểm sau:
1. **Phê duyệt baseline `SRS v1.0`** (`docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`) và xử lý 12 khoảng trống `GAP-01..12` (`DEC-035`).
2. **Phê duyệt chính sách giữ tồn & thanh toán (`DEC-031`):** Chốt chính thức TTL giữ tồn cho thanh toán online (15 phút hay giá trị khác), **thời hạn phân bổ/giữ hàng cho đơn COD**, chính sách retry thanh toán và quy trình xử lý khi webhook thanh toán thành công đến muộn sau khi đã giải phóng giữ tồn.
3. **Chốt biểu phí & vùng giao lắp (`Q-04`, `Q-05`, `Q-06`, `Q-08`):** Thay thế mức phí demo `50.000 VND` bằng bảng phí thực tế theo khu vực/thể tích/tầng/thang máy/lắp đặt, luồng báo giá thủ công (`DEC-033`) và chính sách split shipment/MTO (`DEC-032`).
4. **Chốt nhà cung cấp PSP thật, giới hạn COD & VAT (`Q-09`, `Q-10`, `Q-11`, `ADR-002`):** Chọn PSP thực tế, quy tắc hạn mức COD, công thức VAT/khuyến mại/voucher (`Q-13`).
5. **Chốt chính sách Hủy, Đổi trả, Hoàn tiền & Maker-Checker (`Q-14`, `Q-15`, `Q-16`, `DEC-034`).**
