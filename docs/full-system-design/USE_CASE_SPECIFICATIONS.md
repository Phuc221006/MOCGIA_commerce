# Đặc tả Chi tiết Use Case Toàn Hệ Thống — Mộc Gia Commerce

**Mã tài liệu:** `MG-DOCS-001` (Phase 4)  
**Baseline mã nguồn:** Nhánh `feature/catalog-30-products`, commit `eea45fa08cfef0e4c6f7f19aa502d3724ca69d07`  
**Trạng thái SRS v1.0:** Chờ phê duyệt (`Pending Approval`), chưa có sign-off chính thức.  

Tài liệu này đặc tả đầy đủ **78 Use Case** thuộc **10 nhóm (A–J)** tương ứng 1-1 với **13 nhóm sơ đồ UML Use Case** (`UC-00`..`UC-12`). Mỗi Use Case gồm đủ **24 trường thông tin** theo chuẩn phân tích thiết kế hướng đối tượng.

---

## Mục lục nhanh theo nhóm

| Nhóm | Phân hệ / Sơ đồ liên kết | Số lượng UC | Trạng thái chủ đạo |
| --- | --- | --- | --- |
| Nhóm A: Trang chủ & Điều hướng (UC-01) | A01..A05 | 5 | IMPLEMENTED, PLANNED |
| Nhóm B: Đăng ký, Đăng nhập & Xác thực (UC-02) | B01..B10 | 10 | IMPLEMENTED, PARTIALLY IMPLEMENTED, PLANNED |
| Nhóm C: Quản lý Tài khoản Khách hàng (UC-03) | C01..C08 | 8 | IMPLEMENTED, PLANNED |
| Nhóm D: Danh mục, Tìm kiếm & Bộ lọc (UC-04) | D01..D06 | 6 | IMPLEMENTED, PLANNED |
| Nhóm E: Chi tiết Sản phẩm & Giải mã SKU (UC-05) | E01..E06 | 6 | IMPLEMENTED, PLANNED |
| Nhóm F: Quản lý Giỏ hàng (UC-06 / MG-015) | F01..F08 | 8 | IMPLEMENTED, PLANNED |
| Nhóm G: Checkout & Đặt hàng (UC-07 / Demo 01/12) | G01..G07 | 7 | IMPLEMENTED, IMPLEMENTED — DEMO ONLY, PLANNED |
| Nhóm H: Thanh toán (UC-08) | H01..H06 | 6 | IMPLEMENTED — DEMO ONLY, PLANNED |
| Nhóm I: Quản lý & Tra cứu Đơn hàng (UC-09) | I01..I06 | 6 | IMPLEMENTED, PARTIALLY IMPLEMENTED, PLANNED |
| Nhóm J: Các chức năng dự kiến theo SRS (UC-10, UC-11, UC-12) | J01..J16 | 16 | PLANNED |

---

## Nhóm A: Trang chủ & Điều hướng (UC-01)

### A01: Xem trang chủ và 8 sản phẩm nổi bật

1. **Use Case ID:** `A01`
2. **Tên Use Case:** Xem trang chủ và 8 sản phẩm nổi bật
3. **Nhóm chức năng / Package:** UC-01: Trang chủ & Điều hướng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Rất cao (mỗi lượt truy cập storefront)
7. **Tham chiếu SRS:** `FE-01`, `FR-SRH-01`, `MG-CATALOG-30`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có (truy vấn Catalog nội bộ)
10. **Mô tả ngắn gọn:** Người dùng truy cập trang chủ `/` để xem thông điệp thương hiệu, bộ sưu tập và 8 sản phẩm nổi bật được tải động từ Catalog API.
11. **Trigger (Sự kiện kích hoạt):** Người dùng mở URL gốc `/` của storefront.
12. **Preconditions (Tiền điều kiện):** Backend `/api/v1/products` hoạt động; có ít nhất các sản phẩm `PUBLISHED` trong DB.
13. **Postconditions — Thành công:** Trang chủ hiển thị 8 sản phẩm nổi bật kèm ảnh 4:5 WebP, tên, giá hiệu lực và link tới PDP.
14. **Postconditions — Thất bại:** Nếu API lỗi/timeout, hiển thị trạng thái fallback an toàn, không làm sập trang.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng truy cập `/` | Next.js server/client render layout trang chủ, `Header`, `Collection` (trong `Suspense`). |
| 2 | Hệ thống yêu cầu dữ liệu nổi bật | `Collection.tsx` gọi `GET /api/v1/products?page=1&pageSize=8` (hoặc truy vấn catalog API). |
| 3 | Backend trả danh sách sản phẩm | `CatalogController.list()` trả tối đa 8 sản phẩm `PUBLISHED` kèm ảnh cover và giá hiện hành. |
| 4 | Storefront hiển thị danh sách | Render 8 thẻ sản phẩm với tỷ lệ ảnh 4:5, đường dẫn `/products/{slug}` và CTA xem tất cả. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Người dùng nhấn Xem tất cả):** Chuyển sang `/catalog` (`A03`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Backend không phản hồi):** Hiển thị thông báo tải danh mục thất bại thân thiện, giữ nguyên phần hero và điều hướng.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-CAT-01`, `BR-PRC-01` (chỉ hiển thị sản phẩm `PUBLISHED` và giá hiệu lực).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-01` (LCP <= 2.5s), `NFR-A11Y-01` (WCAG 2.2 AA).
20. **UI Route / Screen liên quan:** `frontend/src/app/page.tsx`, `Collection.tsx`, `Header.tsx` (`/`)
21. **API Endpoint liên quan:** `GET /api/v1/products` (`CatalogController.list`)
22. **Database Tables liên quan:** `product`, `sku`, `sku_price`, `product_media`, `category`
23. **Ghi chú / Khoảng trống:** `MG-CATALOG-30_FINAL.md` xác nhận trang chủ hiển thị 8 link sản phẩm nổi bật duy nhất.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `A01`.

---

### A02: Tìm kiếm nhanh từ thanh điều hướng

1. **Use Case ID:** `A02`
2. **Tên Use Case:** Tìm kiếm nhanh từ thanh điều hướng
3. **Nhóm chức năng / Package:** UC-01: Trang chủ & Điều hướng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-SRH-01`, `FE-01`, `FE-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng nhập từ khóa vào ô tìm kiếm trên `Header` để chuyển nhanh sang trang kết quả `/catalog?q=...`.
11. **Trigger (Sự kiện kích hoạt):** Người dùng gõ từ khóa vào thanh tìm kiếm trên Header và nhấn Enter hoặc nút tìm.
12. **Preconditions (Tiền điều kiện):** Trang storefront đã tải `Header`.
13. **Postconditions — Thành công:** Trình duyệt điều hướng tới `/catalog?q=<từ_khóa>` và hiển thị kết quả khớp.
14. **Postconditions — Thất bại:** Nếu từ khóa rỗng, giữ nguyên hoặc chuyển tới `/catalog` mặc định.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng mở thanh tìm kiếm trên Header | Hiển thị ô nhập từ khóa tìm kiếm. |
| 2 | Người dùng nhập từ khóa (VD: 'sofa') và gửi | Header mã hóa query parameter `q` và điều hướng sang `/catalog?q=sofa`. |
| 3 | Trang Catalog tiếp nhận query | Gọi `GET /api/v1/products?q=sofa` và hiển thị kết quả tìm kiếm. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Từ khóa trống):** Chuyển hướng tới `/catalog` không kèm `q`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Không có sản phẩm khớp):** Trang `/catalog` hiển thị trạng thái không tìm thấy và gợi ý xóa bộ lọc.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-SRH-01`: tìm kiếm tiếng Việt không phân biệt hoa thường.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-04` (search p95 <= 700ms).
20. **UI Route / Screen liên quan:** `Header.tsx` -> `/catalog?q=...`
21. **API Endpoint liên quan:** `GET /api/v1/products?q=...`
22. **Database Tables liên quan:** `product`, `category`
23. **Ghi chú / Khoảng trống:** Đã kiểm chứng trong `MG-CATALOG-30_FINAL.md`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `A02`.

---

### A03: Chuyển hướng từ bộ sưu tập sang Catalog

1. **Use Case ID:** `A03`
2. **Tên Use Case:** Chuyển hướng từ bộ sưu tập sang Catalog
3. **Nhóm chức năng / Package:** UC-01: Trang chủ & Điều hướng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FE-01`, `FE-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng nhấn vào liên kết bộ sưu tập hoặc nút 'Xem tất cả sản phẩm' trên trang chủ để xem toàn bộ 30 sản phẩm.
11. **Trigger (Sự kiện kích hoạt):** Nhấn CTA 'Xem tất cả' hoặc danh mục trên trang chủ.
12. **Preconditions (Tiền điều kiện):** Trang chủ `/` đang hiển thị.
13. **Postconditions — Thành công:** Điều hướng tới `/catalog` (hoặc `/catalog?category=...`), tải danh sách đầy đủ.
14. **Postconditions — Thất bại:** Không áp dụng.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng nhấn CTA xem bộ sưu tập / danh mục | Router chuyển tới `/catalog` kèm query tương ứng (nếu có). |
| 2 | Hệ thống tải danh mục | `CatalogPage` gọi `GET /api/v1/products` và hiển thị bộ lọc + danh sách sản phẩm. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Chọn theo phòng/danh mục):** Truyền tham số `room` hoặc `category` trên URL.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Tham số không hợp lệ):** Backend trả `400 INVALID_QUERY`, giao diện báo lỗi và cho phép đặt lại.
18. **Business Rules (Quy tắc nghiệp vụ):** Chỉ hiển thị sản phẩm `PUBLISHED` và SKU `ACTIVE`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-UX-03` (responsive >= 320px).
20. **UI Route / Screen liên quan:** `Collection.tsx`, `page.tsx` -> `/catalog`
21. **API Endpoint liên quan:** `GET /api/v1/products`
22. **Database Tables liên quan:** `product`, `category`
23. **Ghi chú / Khoảng trống:** Liên kết điều hướng chuẩn của storefront.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `A03`.

---

### A04: Điều hướng giỏ hàng, tài khoản và tra cứu đơn

1. **Use Case ID:** `A04`
2. **Tên Use Case:** Điều hướng giỏ hàng, tài khoản và tra cứu đơn
3. **Nhóm chức năng / Package:** UC-01: Trang chủ & Điều hướng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FE-01`, `FR-CAR-01`, `FR-ORD-01`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng sử dụng thanh điều hướng và chân trang để truy cập nhanh `/cart`, `/login`, `/account`, `/orders` hoặc `/orders/lookup`.
11. **Trigger (Sự kiện kích hoạt):** Nhấn biểu tượng giỏ hàng, tài khoản hoặc liên kết tra cứu đơn trên Header/Footer.
12. **Preconditions (Tiền điều kiện):** Trang web đang mở.
13. **Postconditions — Thành công:** Chuyển đúng route đích theo trạng thái đăng nhập.
14. **Postconditions — Thất bại:** Không áp dụng.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng nhấn biểu tượng/liên kết điều hướng | Client router chuyển đến `/cart`, `/account`, `/orders` hoặc `/orders/lookup`. |
| 2 | Hệ thống kiểm tra phiên nếu cần | Nếu vào `/account` hoặc `/orders` khi chưa đăng nhập, hướng dẫn sang `/login` hoặc `/orders/lookup`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Đã đăng nhập):** Header hiển thị liên kết tài khoản và lịch sử đơn hàng.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Phiên hết hạn):** Yêu cầu đăng nhập lại.
18. **Business Rules (Quy tắc nghiệp vụ):** Phân tách rõ luồng tra cứu đơn Guest (`/orders/lookup`) và Customer (`/orders`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-A11Y-02` (điều hướng đầy đủ bằng bàn phím).
20. **UI Route / Screen liên quan:** `Header.tsx`, `(customer)/layout.tsx`
21. **API Endpoint liên quan:** Tùy route đích (`/api/v1/cart`, `/api/v1/auth/me`)
22. **Database Tables liên quan:** Không truy vấn trực tiếp
23. **Ghi chú / Khoảng trống:** Đã kiểm tra 0 lỗi Axe trên 7 route chính (`BROWSER_QA_REPORT.md`).
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `A04`.

---

### A05: Xem trang nội dung CMS và chính sách

1. **Use Case ID:** `A05`
2. **Tên Use Case:** Xem trang nội dung CMS và chính sách
3. **Nhóm chức năng / Package:** UC-01: Trang chủ & Điều hướng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-OPS-03`, `FR-OPS-04`, `NFR-CMP-01`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng xem các trang nội dung tĩnh/động do CMS quản lý (Giới thiệu, Chính sách đổi trả, Bảo hành, Quyền riêng tư, Điều khoản) có chuẩn SEO/canonical.
11. **Trigger (Sự kiện kích hoạt):** Người dùng nhấn vào liên kết chính sách hoặc landing page.
12. **Preconditions (Tiền điều kiện):** Trang nội dung đã được Admin/Ops xuất bản trong CMS.
13. **Postconditions — Thành công:** Hiển thị nội dung đúng phiên bản xuất bản và metadata SEO.
14. **Postconditions — Thất bại:** Trang chưa xuất bản trả `404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng mở URL trang nội dung / chính sách | Hệ thống tra cứu trang CMS đã xuất bản theo slug. |
| 2 | Hệ thống render nội dung và thẻ SEO | Hiển thị nội dung HTML đã sanitize, canonical URL và breadcrumb. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Slug cũ đã đổi):** Redirect 301 sang slug mới (`FR-OPS-04`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Trang ở trạng thái Draft):** Trả về trang 404.
18. **Business Rules (Quy tắc nghiệp vụ):** `NFR-CMP-01`: công khai đầy đủ các trang pháp lý trước khi go-live.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEO-01`, `NFR-SEO-03`.
20. **UI Route / Screen liên quan:** Dự kiến: `/pages/[slug]`, `/policies/*`
21. **API Endpoint liên quan:** Dự kiến: `GET /api/v1/pages/{slug}`
22. **Database Tables liên quan:** Dự kiến: `cms_page`, `cms_redirect`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `A05`.

---

## Nhóm B: Đăng ký, Đăng nhập & Xác thực (UC-02)

### B01: Đăng ký tài khoản bằng Email

1. **Use Case ID:** `B01`
2. **Tên Use Case:** Đăng ký tài khoản bằng Email
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `PARTIALLY IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-01`, `FR-IDN-12`, `NFR-SEC-03`
8. **Actor chính:** Khách vãng lai
9. **Actor phụ:** Hệ thống Email/SMS (Dự kiến)
10. **Mô tả ngắn gọn:** Khách vãng lai tạo tài khoản mới bằng họ tên, email và mật khẩu; hệ thống băm mật khẩu BCrypt cost 12 và tạo token xác minh email.
11. **Trigger (Sự kiện kích hoạt):** Khách điền form tại `/register` và nhấn Đăng ký.
12. **Preconditions (Tiền điều kiện):** Khách chưa đăng nhập; email chưa tồn tại ở dạng chuẩn hóa.
13. **Postconditions — Thành công:** Tạo `app_user` (`email_verified=false`), gán role `CUSTOMER`, sinh `email_verification_token`, ghi `security_audit_event`.
14. **Postconditions — Thất bại:** Email trùng trả `409`; vi phạm mật khẩu/email/CSRF trả `400`/`403`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách truy cập `/register`, nhập họ tên, email, mật khẩu | Frontend lấy CSRF token qua `GET /api/v1/auth/csrf`. |
| 2 | Frontend gửi `POST /api/v1/auth/register` kèm `X-XSRF-TOKEN` | `AuthController.register()` kiểm tra rate limit `REGISTER` (5/phút) và `@Valid`. |
| 3 | `AuthService.register()` kiểm tra độ dài mật khẩu (12..72 byte UTF-8) và chuẩn hóa email | Truy vấn `AuthStore.byEmail()` kiểm tra trùng lặp. |
| 4 | Lưu tài khoản và token xác minh | Insert `app_user`, `user_role('CUSTOMER')`, `email_verification_token` (SHA-256), ghi `security_audit_event` và trả `201 Created`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Môi trường local bật dev token exposure):** Trả về token mẫu phục vụ kiểm thử (`DEC-038`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Email đã tồn tại):** Trả `409 EMAIL_ALREADY_EXISTS`.
- **E2 (Vượt rate limit):** Trả `429 RATE_LIMITED`.
18. **Business Rules (Quy tắc nghiệp vụ):** `DEC-037`: mật khẩu băm BCrypt cost 12 (`12..72` UTF-8 bytes); email chuẩn hóa `lower(btrim(email))`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-03`, `NFR-SEC-08` (CSRF), `NFR-SEC-13` (rate limit).
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/register/page.tsx`, `AuthForm.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/auth/register` (`AuthController.register`)
22. **Database Tables liên quan:** `app_user`, `user_role`, `email_verification_token`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Thiếu tích hợp SMTP thật và đăng ký bằng SĐT OTP (`FR-IDN-01`). Kiểm thử: `AuthFlowIntegrationTest`, `AuthServiceTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B01`.

---

### B02: Xác minh Email bằng token

1. **Use Case ID:** `B02`
2. **Tên Use Case:** Xác minh Email bằng token
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-01`
8. **Actor chính:** Khách vãng lai
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng gửi token xác minh email để kích hoạt khả năng đăng nhập cho tài khoản vừa đăng ký.
11. **Trigger (Sự kiện kích hoạt):** Khách mở `/verify-email` và gửi token xác minh.
12. **Preconditions (Tiền điều kiện):** Tài khoản đã tồn tại với `email_verification_token` còn hạn và chưa sử dụng.
13. **Postconditions — Thành công:** Đánh dấu `consumed_at` trên token, cập nhật `app_user.email_verified = true`, ghi audit log.
14. **Postconditions — Thất bại:** Token sai, hết hạn hoặc đã dùng trả `400 INVALID_TOKEN`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập hoặc mở link chứa token tại `/verify-email` | Frontend gửi `POST /api/v1/auth/verify-email` kèm `X-XSRF-TOKEN`. |
| 2 | `AuthController.verify()` kiểm tra rate limit `VERIFY_EMAIL` (10/phút) | Chuyển cho `AuthService.verify()`. |
| 3 | `AuthService.verify()` băm SHA-256 và khóa dòng token (`FOR UPDATE`) | Kiểm tra `consumed_at IS NULL`, `revoked_at IS NULL`, `expires_at > now()`. |
| 4 | Cập nhật trạng thái xác minh | Set `consumed_at = now()`, `app_user.email_verified = true`, ghi `security_audit_event` và trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Token chỉ dùng 1 lần.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Replay token đã dùng hoặc hết hạn):** Từ chối với mã `400`, ghi audit `FAILURE`.
18. **Business Rules (Quy tắc nghiệp vụ):** Chưa xác minh email thì không thể đăng nhập (`AuthService.login` chặn).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`, `NFR-SEC-12`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/verify-email/page.tsx`, `AuthForm.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/auth/verify-email` (`AuthController.verify`)
22. **Database Tables liên quan:** `email_verification_token`, `app_user`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B02`.

---

### B03: Đăng nhập hệ thống (JWT + Refresh Cookie)

1. **Use Case ID:** `B03`
2. **Tên Use Case:** Đăng nhập hệ thống (JWT + Refresh Cookie)
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-IDN-02`, `FR-IDN-04`
8. **Actor chính:** Khách vãng lai
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng đăng nhập bằng email và mật khẩu để nhận JWT Access Token ngắn hạn và cookie `MG_REFRESH` (`HttpOnly`).
11. **Trigger (Sự kiện kích hoạt):** Người dùng điền email, mật khẩu tại `/login` và nhấn Đăng nhập.
12. **Preconditions (Tiền điều kiện):** Tài khoản `ACTIVE`, đã `email_verified = true` và không trong thời gian bị khóa (`locked_until`).
13. **Postconditions — Thành công:** Reset `failed_login_attempts`, tạo `refresh_token` theo `family_id`, trả JWT và gắn cookie `MG_REFRESH`.
14. **Postconditions — Thất bại:** Sai mật khẩu tăng `failed_login_attempts` (khóa tạm nếu vượt ngưỡng), ghi audit `FAILURE`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng nhập email, mật khẩu tại `/login` | Frontend gửi `POST /api/v1/auth/login` kèm `X-XSRF-TOKEN`. |
| 2 | `AuthController.login()` kiểm tra rate limit `LOGIN` (10/phút) | Gọi `AuthService.login()`. |
| 3 | `AuthService.login()` khóa dòng `app_user` và kiểm tra trạng thái/lockout/BCrypt | Xác thực mật khẩu và `email_verified = true`. |
| 4 | Cấp cặp token phiên | Tạo JWT HS256 (chứa `sid`, `uv`, `roles`) và `refresh_token`, trả `200 OK` + `Set-Cookie: MG_REFRESH`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Trình duyệt đang có giỏ Guest `MG_CART`):** Frontend gọi tiếp `B08` (`POST /api/v1/cart/merge`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Sai thông tin đăng nhập):** Trả thông điệp chung chống dò email (`401`).
- **E2 (Chưa xác minh email):** Trả `403`.
- **E3 (Tài khoản bị khóa tạm):** Trả `423`.
18. **Business Rules (Quy tắc nghiệp vụ):** Rate limit + lockout chống brute-force (`FR-IDN-04`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-04`, `NFR-SEC-13`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/login/page.tsx`, `AuthForm.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/auth/login` (`AuthController.login`)
22. **Database Tables liên quan:** `app_user`, `user_role`, `refresh_token`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`, `AuthServiceTest`, `AuthControllerWebTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B03`.

---

### B04: Làm mới phiên đăng nhập (Refresh Rotation)

1. **Use Case ID:** `B04`
2. **Tên Use Case:** Làm mới phiên đăng nhập (Refresh Rotation)
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-IDN-02`, `NFR-SEC-04`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Hệ thống xoay vòng `MG_REFRESH` cookie để cấp Access Token mới và thu hồi toàn bộ chuỗi `family_id` nếu phát hiện tái sử dụng token cũ.
11. **Trigger (Sự kiện kích hoạt):** Access Token hết hạn hoặc client chủ động làm mới phiên.
12. **Preconditions (Tiền điều kiện):** Trình duyệt có cookie `MG_REFRESH` hợp lệ và request có `Origin` thuộc allowlist.
13. **Postconditions — Thành công:** Đánh dấu token cũ `rotated_at`, tạo token mới cùng `family_id`, trả JWT mới + cookie `MG_REFRESH` mới.
14. **Postconditions — Thất bại:** Nếu phát hiện reuse token đã xoay vòng, thu hồi toàn bộ `family_id` và xóa cookie `MG_REFRESH`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `POST /api/v1/auth/refresh` | `AuthController.refresh()` kiểm tra `Origin` header, CSRF và rate limit `REFRESH` (30/phút). |
| 2 | `AuthService.refresh()` tra cứu `refresh_token` theo SHA-256 | Kiểm tra `revoked_at`, `rotated_at`, `expires_at` và trạng thái `app_user`. |
| 3 | Xoay vòng token an toàn | Cập nhật `rotated_at`, `replaced_by_id`, chèn bản ghi `refresh_token` mới, trả `200 OK` + cookie mới. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Phát hiện replay token đã xoay vòng):** Thu hồi tất cả token trong `family_id`, trả `401` và xóa cookie.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu cookie `MG_REFRESH` hoặc sai `Origin`):** Từ chối `401`/`403`.
18. **Business Rules (Quy tắc nghiệp vụ):** Refresh token rotation + reuse detection theo OWASP ASVS.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-04`, `NFR-SEC-08`.
20. **UI Route / Screen liên quan:** `frontend/src/lib/account-api.ts`
21. **API Endpoint liên quan:** `POST /api/v1/auth/refresh` (`AuthController.refresh`)
22. **Database Tables liên quan:** `refresh_token`, `app_user`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`, `AuthControllerWebTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B04`.

---

### B05: Đăng xuất phiên hiện tại

1. **Use Case ID:** `B05`
2. **Tên Use Case:** Đăng xuất phiên hiện tại
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-02`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng đăng xuất khỏi phiên hiện tại; hệ thống thu hồi family `refresh_token` và xóa cookie `MG_REFRESH`.
11. **Trigger (Sự kiện kích hoạt):** Người dùng nhấn nút Đăng xuất.
12. **Preconditions (Tiền điều kiện):** Người dùng đang có phiên đăng nhập hoặc cookie `MG_REFRESH`.
13. **Postconditions — Thành công:** Thu hồi `refresh_token` trong DB, xóa cookie `MG_REFRESH`, xóa Access Token ở client.
14. **Postconditions — Thất bại:** Vẫn xóa cookie phía client để đảm bảo an toàn.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng nhấn Đăng xuất | Frontend gửi `POST /api/v1/auth/logout` kèm `X-XSRF-TOKEN` và kiểm tra `Origin`. |
| 2 | `AuthService.logout()` thu hồi refresh token | Cập nhật `revoked_at = now()` cho family tương ứng và ghi `security_audit_event`. |
| 3 | Trả kết quả và xóa cookie | Trả `200 OK` kèm header xóa `MG_REFRESH`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có cookie `MG_REFRESH`):** Trả `200 OK` an toàn và xóa trạng thái client.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (`Origin` không hợp lệ):** Từ chối theo kiểm tra bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** Đăng xuất vô hiệu hóa chuỗi refresh token hiện tại.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-04`.
20. **UI Route / Screen liên quan:** `Header.tsx`, `AccountPage.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/auth/logout` (`AuthController.logout`)
22. **Database Tables liên quan:** `refresh_token`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`, `AuthControllerWebTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B05`.

---

### B06: Yêu cầu quên mật khẩu

1. **Use Case ID:** `B06`
2. **Tên Use Case:** Yêu cầu quên mật khẩu
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `PARTIALLY IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-03`
8. **Actor chính:** Khách vãng lai
9. **Actor phụ:** Hệ thống Email/SMS (Dự kiến)
10. **Mô tả ngắn gọn:** Khách hàng nhập email để yêu cầu token đặt lại mật khẩu; hệ thống luôn trả thông điệp đồng nhất `202 Accepted` để tránh lộ tài khoản.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Quên mật khẩu' tại `/login` và gửi form tại `/forgot-password`.
12. **Preconditions (Tiền điều kiện):** Khách truy cập `/forgot-password`.
13. **Postconditions — Thành công:** Nếu email tồn tại & `ACTIVE`, tạo `password_reset_token` (SHA-256) và thu hồi token cũ.
14. **Postconditions — Thất bại:** Vượt rate limit trả `429`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập email tại `/forgot-password` | Frontend gửi `POST /api/v1/auth/forgot-password` kèm `X-XSRF-TOKEN`. |
| 2 | `AuthController.forgot()` kiểm tra rate limit (5/phút) | Gọi `AuthService.forgot()`. |
| 3 | `AuthService.forgot()` xử lý không lộ thông tin | Nếu email tồn tại, tạo `password_reset_token`; luôn trả `202 Accepted` với cùng nội dung. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Email không tồn tại):** Không tạo token nhưng vẫn trả `202 Accepted` giống hệt trường hợp thành công.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Vượt rate limit):** Trả `429 RATE_LIMITED`.
18. **Business Rules (Quy tắc nghiệp vụ):** Chống dò email người dùng (`account enumeration`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`, `NFR-SEC-13`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/forgot-password/page.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/auth/forgot-password` (`AuthController.forgot`)
22. **Database Tables liên quan:** `app_user`, `password_reset_token`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Chưa gửi email thật ở local (`AuthServiceTest` xác minh profile default/prod không lộ dev token).
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B06`.

---

### B07: Đặt lại mật khẩu bằng token

1. **Use Case ID:** `B07`
2. **Tên Use Case:** Đặt lại mật khẩu bằng token
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-03`
8. **Actor chính:** Khách vãng lai
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng dùng token đặt lại mật khẩu để thiết lập mật khẩu mới; hệ thống tăng `session_version` và thu hồi toàn bộ refresh token cũ.
11. **Trigger (Sự kiện kích hoạt):** Người dùng mở `/reset-password`, nhập token và mật khẩu mới.
12. **Preconditions (Tiền điều kiện):** Có `password_reset_token` hợp lệ, chưa dùng và còn hạn.
13. **Postconditions — Thành công:** Cập nhật `password_hash`, tăng `session_version`, thu hồi mọi `refresh_token`, xóa cookie `MG_REFRESH`.
14. **Postconditions — Thất bại:** Token không hợp lệ/hết hạn trả `400`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng nhập token và mật khẩu mới tại `/reset-password` | Frontend gửi `POST /api/v1/auth/reset-password`. |
| 2 | `AuthController.reset()` kiểm tra rate limit (10/phút) | Gọi `AuthService.reset()`. |
| 3 | `AuthService.reset()` xác thực token & mật khẩu | Đánh dấu `consumed_at`, băm BCrypt mật khẩu mới, tăng `session_version`, thu hồi `refresh_token`. |
| 4 | Hoàn tất | Trả `200 OK` và xóa cookie `MG_REFRESH`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Token chỉ dùng 1 lần.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Mật khẩu mới sai chuẩn 12..72 byte):** Trả `400`.
18. **Business Rules (Quy tắc nghiệp vụ):** Đổi/đặt lại mật khẩu phải vô hiệu hóa mọi phiên đăng nhập cũ (`session_version + 1`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-03`, `NFR-SEC-04`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/reset-password/page.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/auth/reset-password` (`AuthController.reset`)
22. **Database Tables liên quan:** `password_reset_token`, `app_user`, `refresh_token`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B07`.

---

### B08: Hợp nhất giỏ hàng khách sau đăng nhập

1. **Use Case ID:** `B08`
2. **Tên Use Case:** Hợp nhất giỏ hàng khách sau đăng nhập
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-CAR-03`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Ngay sau khi đăng nhập thành công, nếu trình duyệt có cookie giỏ Guest `MG_CART`, hệ thống kích hoạt hợp nhất sang giỏ tài khoản.
11. **Trigger (Sự kiện kích hoạt):** Mở rộng (`<<extend>>`) từ `B03` khi đăng nhập thành công và có cookie `MG_CART`.
12. **Preconditions (Tiền điều kiện):** Khách hàng vừa nhận JWT hợp lệ và trình duyệt còn cookie `MG_CART`.
13. **Postconditions — Thành công:** Giỏ Guest được hợp nhất (`status = 'MERGED'`), cookie `MG_CART` bị xóa.
14. **Postconditions — Thất bại:** Nếu không có cookie `MG_CART`, bỏ qua bước hợp nhất.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client nhận JWT thành công từ `B03` | Tự động gọi `POST /api/v1/cart/merge` kèm Bearer JWT và cookie `MG_CART`. |
| 2 | `CartService.merge()` thực thi hợp nhất giao dịch | Cộng dồn SKU, kẹp giới hạn `max_per_order`, đánh dấu giỏ Guest `MERGED`. |
| 3 | Xóa cookie `MG_CART` | Trả giỏ hàng tài khoản đã cập nhật. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Giỏ Guest rỗng hoặc đã hết hạn):** Vẫn xóa cookie cũ an toàn.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Lỗi mạng khi merge):** Không làm mất phiên đăng nhập; giỏ Guest vẫn còn tới khi merge lại.
18. **Business Rules (Quy tắc nghiệp vụ):** `DEC-042..044`: hợp nhất xác định, idempotent.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-03`.
20. **UI Route / Screen liên quan:** `AuthForm.tsx`, `cart-api.ts`
21. **API Endpoint liên quan:** `POST /api/v1/cart/merge` (`CartController.merge`)
22. **Database Tables liên quan:** `cart`, `cart_item`
23. **Ghi chú / Khoảng trống:** Chi tiết nghiệp vụ xem thêm tại `F05`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B08`.

---

### B09: Đăng xuất toàn bộ thiết bị & quản lý phiên

1. **Use Case ID:** `B09`
2. **Tên Use Case:** Đăng xuất toàn bộ thiết bị & quản lý phiên
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-02`, `FR-IDN-06`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng xem danh sách các phiên/thiết bị đang đăng nhập và thu hồi từng phiên hoặc đăng xuất tất cả thiết bị.
11. **Trigger (Sự kiện kích hoạt):** Khách truy cập mục Bảo mật trong tài khoản.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập.
13. **Postconditions — Thành công:** Các `refresh_token` bị thu hồi và `session_version` được tăng khi thu hồi toàn bộ.
14. **Postconditions — Thất bại:** Không áp dụng.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở danh sách phiên hoạt động | Hệ thống liệt kê các family `refresh_token` còn hiệu lực. |
| 2 | Khách chọn thu hồi 1 phiên hoặc tất cả | Backend thu hồi `refresh_token` và tăng `session_version`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Chỉ thu hồi phiên khác):** Giữ nguyên phiên hiện tại.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Phiên hết hạn):** Yêu cầu đăng nhập lại.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-IDN-06`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-04`.
20. **UI Route / Screen liên quan:** Dự kiến: `/account/security`
21. **API Endpoint liên quan:** Dự kiến: `GET /api/v1/account/sessions`, `POST /api/v1/auth/logout-all`
22. **Database Tables liên quan:** `refresh_token`, `app_user`
23. **Ghi chú / Khoảng trống:** Chưa triển khai endpoint/UI trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B09`.

---

### B10: Xác thực MFA cho tài khoản nội bộ

1. **Use Case ID:** `B10`
2. **Tên Use Case:** Xác thực MFA cho tài khoản nội bộ
3. **Nhóm chức năng / Package:** UC-02: Đăng ký, Đăng nhập & Xác thực
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-07`, `NFR-SEC-05`
8. **Actor chính:** Quản trị viên, Nhân viên vận hành, Nhân viên kho, Nhân viên CSKH
9. **Actor phụ:** Ứng dụng TOTP / SSO (Dự kiến)
10. **Mô tả ngắn gọn:** Bắt buộc xác thực đa yếu tố (MFA) và step-up authentication cho mọi tài khoản nội bộ truy cập Admin Portal.
11. **Trigger (Sự kiện kích hoạt):** Nhân sự nội bộ đăng nhập cổng quản trị.
12. **Preconditions (Tiền điều kiện):** Tài khoản có role `ADMIN` hoặc `STAFF`.
13. **Postconditions — Thành công:** Cấp phiên quản trị đã xác thực MFA.
14. **Postconditions — Thất bại:** Chặn truy cập Admin Portal nếu chưa hoàn thành MFA.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân sự nhập thông tin đăng nhập nội bộ | Hệ thống kiểm tra mật khẩu/SSO. |
| 2 | Hệ thống yêu cầu mã OTP/TOTP bước 2 | Xác thực mã MFA và cấp phiên quản trị giới hạn thời gian. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Thao tác nhạy cảm như duyệt hoàn tiền):** Yêu cầu xác nhận lại MFA (step-up).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Sai mã MFA quá số lần):** Khóa tạm và ghi audit log cảnh báo.
18. **Business Rules (Quy tắc nghiệp vụ):** 100% tài khoản Admin/Staff bắt buộc MFA (`NFR-SEC-05`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`.
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/login`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/auth/mfa`
22. **Database Tables liên quan:** Dự kiến: `mfa_enrollment`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Chưa triển khai Admin Portal trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `B10`.

---

## Nhóm C: Quản lý Tài khoản Khách hàng (UC-03)

### C01: Xem tổng quan tài khoản (/account)

1. **Use Case ID:** `C01`
2. **Tên Use Case:** Xem tổng quan tài khoản (/account)
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-05`, `FE-09`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng xem trang tổng quan tài khoản gồm thông tin cơ bản và điều hướng tới hồ sơ, sổ địa chỉ, lịch sử đơn hàng.
11. **Trigger (Sự kiện kích hoạt):** Khách truy cập `/account`.
12. **Preconditions (Tiền điều kiện):** Khách có JWT hợp lệ.
13. **Postconditions — Thành công:** Hiển thị thông tin người dùng từ `/api/v1/account/profile`.
14. **Postconditions — Thất bại:** Chưa đăng nhập chuyển hướng hoặc yêu cầu đăng nhập.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở `/account` | `AccountPage` (`section='overview'`) gọi `GET /api/v1/account/profile` với Bearer JWT. |
| 2 | `AccountController.profile()` đọc `userId` từ JWT subject | Gọi `AuthService.profile(userId)` và trả về `AuthDtos.User`. |
| 3 | Hiển thị trang tổng quan | Render họ tên, email, liên kết tới `/account/profile`, `/account/addresses`, `/orders`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Xem trực tiếp.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (JWT hết hạn):** Client gọi refresh `B04` hoặc chuyển về `/login`.
18. **Business Rules (Quy tắc nghiệp vụ):** Chỉ trả thông tin của chính `userId` trong JWT (`anti-IDOR`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/account/page.tsx`, `AccountPage.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/account/profile` (`AccountController.profile`)
22. **Database Tables liên quan:** `app_user`
23. **Ghi chú / Khoảng trống:** `/account/orders` redirect server-side sang `/orders`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C01`.

---

### C02: Xem và cập nhật hồ sơ cá nhân

1. **Use Case ID:** `C02`
2. **Tên Use Case:** Xem và cập nhật hồ sơ cá nhân
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-05`, `FE-09`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng xem và chỉnh sửa họ tên, số điện thoại, ngày sinh tại `/account/profile`.
11. **Trigger (Sự kiện kích hoạt):** Khách mở `/account/profile`, sửa thông tin và nhấn Lưu.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập; dữ liệu nhập hợp lệ (ngày sinh không ở tương lai, SĐT hợp lệ).
13. **Postconditions — Thành công:** Cập nhật `app_user` (`full_name`, `phone`, `birth_date`), ghi `security_audit_event`.
14. **Postconditions — Thất bại:** Dữ liệu sai định dạng trả `400`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở `/account/profile` | Hiển thị dữ liệu hồ sơ hiện tại. |
| 2 | Khách sửa họ tên / SĐT / ngày sinh và lưu | Gửi `PATCH /api/v1/account/profile` với `AuthDtos.ProfileUpdate`. |
| 3 | `AuthService.updateProfile()` cập nhật DB | Ghi `security_audit_event` và trả `AuthDtos.User` mới. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Xóa trường tùy chọn):** Cho phép `phone` và `birthDate` là `null` (`AuthDtosValidationTest`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Ngày sinh ở tương lai / SĐT không an toàn):** Trả `400` kèm `field_errors`.
18. **Business Rules (Quy tắc nghiệp vụ):** Không cho phép tự đổi email đã xác minh trực tiếp qua endpoint này.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-07`, `NFR-A11Y-04`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/account/profile/page.tsx`, `AccountPage.tsx`
21. **API Endpoint liên quan:** `GET/PATCH /api/v1/account/profile` (`AccountController.profile/update`)
22. **Database Tables liên quan:** `app_user`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`, `AuthDtosValidationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C02`.

---

### C03: Xem danh sách sổ địa chỉ

1. **Use Case ID:** `C03`
2. **Tên Use Case:** Xem danh sách sổ địa chỉ
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-05`, `FE-09`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng xem toàn bộ địa chỉ giao hàng đã lưu của mình tại `/account/addresses`.
11. **Trigger (Sự kiện kích hoạt):** Khách truy cập `/account/addresses` hoặc mở bước chọn địa chỉ tại `/checkout`.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập.
13. **Postconditions — Thành công:** Trả danh sách `AuthDtos.Address` thuộc quyền sở hữu của `userId`.
14. **Postconditions — Thất bại:** Chưa đăng nhập trả `401`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở `/account/addresses` | Frontend gọi `GET /api/v1/account/addresses`. |
| 2 | `AccountController.addresses()` truy vấn theo `userId` | Trả danh sách địa chỉ sắp xếp theo thời gian tạo/mặc định. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Chưa có địa chỉ nào):** Hiển thị trạng thái trống và nút thêm địa chỉ mới.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (401 Unauthorized):** Yêu cầu đăng nhập.
18. **Business Rules (Quy tắc nghiệp vụ):** Chỉ đọc địa chỉ có `user_id = currentUserId`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/account/addresses/page.tsx`, `AccountPage.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/account/addresses` (`AccountController.addresses`)
22. **Database Tables liên quan:** `address`
23. **Ghi chú / Khoảng trống:** Cũng được tái sử dụng trong `CheckoutPage` (`G02`).
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C03`.

---

### C04: Thêm địa chỉ giao hàng mới

1. **Use Case ID:** `C04`
2. **Tên Use Case:** Thêm địa chỉ giao hàng mới
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-IDN-05`, `FR-CHK-02`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng thêm một địa chỉ giao hàng mới vào sổ địa chỉ cá nhân.
11. **Trigger (Sự kiện kích hoạt):** Nhấn 'Thêm địa chỉ' tại `/account/addresses` và gửi form.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập; các trường bắt buộc (`recipientName`, `phone`, `line1`, `district`, `province`) hợp lệ.
13. **Postconditions — Thành công:** Lưu bản ghi `address` mới (`201 Created`); nếu `isDefault = true`, gỡ cờ mặc định ở địa chỉ cũ.
14. **Postconditions — Thất bại:** Dữ liệu thiếu/không hợp lệ trả `400`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập thông tin địa chỉ mới | Frontend gửi `POST /api/v1/account/addresses` với `AuthDtos.AddressInput`. |
| 2 | `AuthService.saveAddress()` validate và lưu DB | Nếu đặt làm mặc định, cập nhật unique partial index `uq_address_default_user`. |
| 3 | Trả địa chỉ mới tạo | Trả `201 Created` với `AuthDtos.Address`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không nhập `ward`):** Trường `ward` cho phép `null` theo `V1` và bản vá `DEMO-1201_FINAL.md`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Ký tự không an toàn / thiếu trường bắt buộc):** Trả `400`.
18. **Business Rules (Quy tắc nghiệp vụ):** Mỗi user chỉ có tối đa 1 địa chỉ mặc định (`uq_address_default_user`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-07`.
20. **UI Route / Screen liên quan:** `AccountPage.tsx` (`/account/addresses`)
21. **API Endpoint liên quan:** `POST /api/v1/account/addresses` (`AccountController.create`)
22. **Database Tables liên quan:** `address`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`, `AuthDtosValidationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C04`.

---

### C05: Chỉnh sửa và đặt địa chỉ mặc định

1. **Use Case ID:** `C05`
2. **Tên Use Case:** Chỉnh sửa và đặt địa chỉ mặc định
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-05`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng cập nhật thông tin địa chỉ đã lưu hoặc chuyển cờ địa chỉ mặc định.
11. **Trigger (Sự kiện kích hoạt):** Khách chọn 'Sửa' hoặc 'Đặt làm mặc định' trên một địa chỉ.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập và sở hữu `addressId`.
13. **Postconditions — Thành công:** Cập nhật `address` và đảm bảo chỉ 1 địa chỉ mặc định.
14. **Postconditions — Thất bại:** Truy cập `addressId` của người khác bị từ chối `404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chỉnh sửa địa chỉ và lưu | Gửi `PATCH /api/v1/account/addresses/{addressId}`. |
| 2 | `AuthService.saveAddress()` kiểm tra quyền sở hữu và cập nhật | Ghi audit event và trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Đổi mặc định):** Gỡ `is_default` trên địa chỉ mặc định trước đó trong cùng transaction.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (`addressId` không thuộc user):** Trả `404` chống IDOR.
18. **Business Rules (Quy tắc nghiệp vụ):** Thay đổi sổ địa chỉ không làm thay đổi `shipping_snapshot` của các đơn hàng đã đặt trước đó.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `AccountPage.tsx` (`/account/addresses`)
21. **API Endpoint liên quan:** `PATCH /api/v1/account/addresses/{addressId}` (`AccountController.edit`)
22. **Database Tables liên quan:** `address`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Đã kiểm chứng tính bất biến snapshot trong `CheckoutIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C05`.

---

### C06: Xóa địa chỉ giao hàng

1. **Use Case ID:** `C06`
2. **Tên Use Case:** Xóa địa chỉ giao hàng
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-05`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng xóa một địa chỉ khỏi sổ địa chỉ cá nhân.
11. **Trigger (Sự kiện kích hoạt):** Nhấn nút 'Xóa' trên địa chỉ tại `/account/addresses`.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập và sở hữu `addressId`.
13. **Postconditions — Thành công:** Xóa bản ghi `address` thuộc user và trả `200 OK`.
14. **Postconditions — Thất bại:** `addressId` không thuộc user trả `404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhấn Xóa địa chỉ | Frontend gửi `DELETE /api/v1/account/addresses/{addressId}`. |
| 2 | `AuthService.deleteAddress()` kiểm tra quyền sở hữu và xóa | Ghi `security_audit_event` và trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Thực hiện xóa trực tiếp.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Không tìm thấy hoặc không thuộc user):** Trả `404`.
18. **Business Rules (Quy tắc nghiệp vụ):** Không ảnh hưởng các đơn đã đặt vì `commerce_order` lưu `shipping_snapshot`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `AccountPage.tsx` (`/account/addresses`)
21. **API Endpoint liên quan:** `DELETE /api/v1/account/addresses/{addressId}` (`AccountController.delete`)
22. **Database Tables liên quan:** `address`, `security_audit_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `AuthFlowIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C06`.

---

### C07: Quản lý tùy chọn bảo mật và rút consent

1. **Use Case ID:** `C07`
2. **Tên Use Case:** Quản lý tùy chọn bảo mật và rút consent
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-IDN-08`, `FR-IDN-09`, `BR-PRV-01`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng xem lại phiên bản điều khoản đã đồng ý và rút/cấp lại consent marketing theo kênh mà không làm khóa tài khoản mua hàng.
11. **Trigger (Sự kiện kích hoạt):** Khách truy cập mục Quyền riêng tư trong tài khoản.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập.
13. **Postconditions — Thành công:** Lưu bản ghi lịch sử thay đổi consent mới theo phiên bản và timestamp.
14. **Postconditions — Thất bại:** Không áp dụng.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở mục Tùy chọn quyền riêng tư | Hiển thị trạng thái consent theo từng kênh (Email, SMS, Zalo, Analytics). |
| 2 | Khách thay đổi lựa chọn và lưu | Ghi nhận consent ledger bất biến. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Rút toàn bộ consent marketing):** Tài khoản vẫn mua hàng bình thường.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Lỗi hệ thống):** Trả `500`.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-PRV-01`: Tách biệt consent marketing khỏi điều khoản mua hàng.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PRV-02`, `NFR-PRV-05`.
20. **UI Route / Screen liên quan:** Dự kiến: `/account/privacy`
21. **API Endpoint liên quan:** Dự kiến: `GET/PATCH /api/v1/account/consents`
22. **Database Tables liên quan:** Dự kiến: `user_consent`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C07`.

---

### C08: Yêu cầu xuất dữ liệu cá nhân / đóng tài khoản

1. **Use Case ID:** `C08`
2. **Tên Use Case:** Yêu cầu xuất dữ liệu cá nhân / đóng tài khoản
3. **Nhóm chức năng / Package:** UC-03: Quản lý Tài khoản Khách hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Rất thấp
7. **Tham chiếu SRS:** `FR-IDN-10`, `BR-PRV-02`, `NFR-PRV-03`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Hệ thống Email/Thông báo (Dự kiến)
10. **Mô tả ngắn gọn:** Khách hàng gửi yêu cầu DSAR tải bản sao dữ liệu cá nhân hoặc đóng/ẩn danh tài khoản theo quy định lưu trữ pháp lý.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Tải dữ liệu cá nhân' hoặc 'Đóng tài khoản'.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập và xác nhận lại mật khẩu.
13. **Postconditions — Thành công:** Tạo yêu cầu DSAR bất đồng bộ; khi đóng tài khoản thì ẩn danh PII nhưng giữ chứng từ giao dịch bắt buộc.
14. **Postconditions — Thất bại:** Đơn hàng đang xử lý chưa hoàn tất chặn đóng tài khoản ngay.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách gửi yêu cầu xuất dữ liệu hoặc đóng tài khoản | Xác nhận lại danh tính. |
| 2 | Hệ thống tạo tác vụ DSAR | Xử lý bất đồng bộ, gửi link tải có thời hạn hoặc thực hiện ẩn danh. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Còn đơn đang giao):** Thông báo chờ hoàn tất giao dịch trước khi đóng tài khoản.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Xác thực mật khẩu sai):** Từ chối yêu cầu.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-PRV-02`: Tôn trọng nghĩa vụ lưu trữ hóa đơn/giao dịch tối thiểu theo pháp luật.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PRV-03`, `NFR-PRV-06`.
20. **UI Route / Screen liên quan:** Dự kiến: `/account/privacy`
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/account/dsar-exports`, `POST /api/v1/account/close`
22. **Database Tables liên quan:** Dự kiến: `dsar_request`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `C08`.

---

## Nhóm D: Danh mục, Tìm kiếm & Bộ lọc (UC-04)

### D01: Xem danh sách sản phẩm phân trang

1. **Use Case ID:** `D01`
2. **Tên Use Case:** Xem danh sách sản phẩm phân trang
3. **Nhóm chức năng / Package:** UC-04: Danh mục, Tìm kiếm & Bộ lọc
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-SRH-07`, `FE-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng duyệt danh mục 30 sản phẩm công khai (`PUBLISHED`) tại `/catalog` với phân trang `page`/`pageSize` (1..48).
11. **Trigger (Sự kiện kích hoạt):** Khách mở `/catalog` hoặc chuyển trang.
12. **Preconditions (Tiền điều kiện):** Có dữ liệu sản phẩm `PUBLISHED` trong DB (`V3` + `V6`).
13. **Postconditions — Thành công:** Hiển thị danh sách sản phẩm khớp, tổng số trang, ảnh 4:5 và khoảng giá hiệu lực.
14. **Postconditions — Thất bại:** `pageSize > 48` hoặc tham số sai trả `400 INVALID_QUERY`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở `/catalog` | Frontend gọi `GET /api/v1/products?page=1&pageSize=24`. |
| 2 | `CatalogService.list()` đọc dữ liệu và giá/ATP hiện hành | Lọc chỉ lấy `product.status = 'PUBLISHED'` và `sku.status = 'ACTIVE'`. |
| 3 | Phân trang và trả kết quả | Trả `Envelope<Listing>` với `items`, `pagination`, `facets`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Trang vượt quá tổng số trang):** Trả danh sách `items: []` an toàn (`CatalogIntegrationTest`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Query không hợp lệ):** Trả `400 INVALID_QUERY`.
18. **Business Rules (Quy tắc nghiệp vụ):** Không bao giờ trả về sản phẩm `DRAFT` (như `don-mo`) hoặc `ARCHIVED`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02` (read API p95 <= 500ms).
20. **UI Route / Screen liên quan:** `frontend/src/app/catalog/page.tsx`, `ProductThumb.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products` (`CatalogController.list`)
22. **Database Tables liên quan:** `product`, `category`, `sku`, `sku_price`, `product_media`, `inventory_balance`
23. **Ghi chú / Khoảng trống:** `MG-CATALOG-30_FINAL.md`: 30 sản phẩm công khai, 1 draft (`don-mo`).
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `D01`.

---

### D02: Tìm kiếm sản phẩm theo từ khóa tiếng Việt

1. **Use Case ID:** `D02`
2. **Tên Use Case:** Tìm kiếm sản phẩm theo từ khóa tiếng Việt
3. **Nhóm chức năng / Package:** UC-04: Danh mục, Tìm kiếm & Bộ lọc
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-SRH-01`, `FE-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng tìm sản phẩm theo từ khóa tiếng Việt có/không dấu, không phân biệt hoa thường.
11. **Trigger (Sự kiện kích hoạt):** Khách nhập từ khóa vào `QueryForm` trên `/catalog` hoặc từ `Header`.
12. **Preconditions (Tiền điều kiện):** Trang `/catalog` đang mở.
13. **Postconditions — Thành công:** Hiển thị sản phẩm khớp tên/mô tả/mã liên quan và cập nhật URL `?q=...`.
14. **Postconditions — Thất bại:** Không có kết quả hiển thị thông báo gợi ý xóa bộ lọc.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập từ khóa và gửi form | URL cập nhật `?q=...`. |
| 2 | `CatalogService.list()` áp dụng điều kiện tìm kiếm | Kết hợp cùng các filter đang bật và trả kết quả. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Xóa từ khóa):** Tải lại toàn bộ danh mục.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Từ khóa chỉ chứa khoảng trắng):** Bỏ qua hoặc chuẩn hóa.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-SRH-01`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-04` (<= 700ms).
20. **UI Route / Screen liên quan:** `frontend/src/components/catalog/QueryForm.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products?q=...`
22. **Database Tables liên quan:** `product`, `sku`
23. **Ghi chú / Khoảng trống:** `q=sofa` trả về 6 sản phẩm (`MG-CATALOG-30_FINAL.md`).
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `D02`.

---

### D03: Lọc đa chiều theo danh mục, phòng, phong cách, chất liệu, màu, giá

1. **Use Case ID:** `D03`
2. **Tên Use Case:** Lọc đa chiều theo danh mục, phòng, phong cách, chất liệu, màu, giá
3. **Nhóm chức năng / Package:** UC-04: Danh mục, Tìm kiếm & Bộ lọc
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-SRH-04`, `FR-SRH-05`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng lọc sản phẩm theo danh mục (kể cả danh mục con), không gian phòng, phong cách, chất liệu, màu sắc, kích thước, khoảng giá và tình trạng sẵn hàng theo quy tắc cùng 1 SKU (`same-SKU conjunction`).
11. **Trigger (Sự kiện kích hoạt):** Khách chọn checkbox/range trên `Filters.tsx`.
12. **Preconditions (Tiền điều kiện):** Trang `/catalog` đã tải facets.
13. **Postconditions — Thành công:** Hiển thị sản phẩm có ít nhất 1 SKU thỏa mãn đồng thời mọi điều kiện lọc và cập nhật facet counts.
14. **Postconditions — Thất bại:** Khoảng giá min > max hoặc giá trị sai kiểu trả `400 INVALID_QUERY`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn bộ lọc trên desktop hoặc dialog bộ lọc mobile | Cập nhật URL query params. |
| 2 | `CatalogService.list()` kiểm tra `same-SKU conjunction` | Khớp danh mục đệ quy, thuộc tính SKU, khoảng giá hiệu lực và ATP. |
| 3 | Tính `facet counts` theo từng sản phẩm | Trả kết quả và cập nhật số lượng từng tùy chọn lọc. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Nhấn Xóa tất cả bộ lọc):** Quay về `/catalog` mặc định.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Truyền tham số lạ hoặc sai kiểu):** `CatalogQuery` từ chối `400 INVALID_QUERY`.
18. **Business Rules (Quy tắc nghiệp vụ):** Same-SKU conjunction & đếm facet theo Product (`CatalogIntegrationTest`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`, `NFR-UX-03`.
20. **UI Route / Screen liên quan:** `frontend/src/components/catalog/Filters.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products?category=...&room=...&style=...&material=...&color=...`
22. **Database Tables liên quan:** `category`, `product`, `sku`, `sku_option_value`, `sku_price`, `inventory_balance`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CatalogIntegrationTest.enforcesSameSkuFilterConjunctionAndCategoryDescendants`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `D03`.

---

### D04: Sắp xếp danh sách sản phẩm

1. **Use Case ID:** `D04`
2. **Tên Use Case:** Sắp xếp danh sách sản phẩm
3. **Nhóm chức năng / Package:** UC-04: Danh mục, Tìm kiếm & Bộ lọc
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-SRH-06`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng sắp xếp kết quả trên `/catalog` theo thứ tự nổi bật, mới nhất, giá tăng dần, giá giảm dần (có tie-breaker ổn định).
11. **Trigger (Sự kiện kích hoạt):** Khách chọn tiêu chí sắp xếp trên dropdown.
12. **Preconditions (Tiền điều kiện):** Trang `/catalog` đang mở.
13. **Postconditions — Thành công:** Danh sách được sắp xếp ổn định và đồng bộ với URL `?sort=...`.
14. **Postconditions — Thất bại:** Giá trị `sort` không hợp lệ trả `400`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn tiêu chí sắp xếp | Frontend cập nhật query `?sort=...` và reset về `page=1`. |
| 2 | Backend sắp xếp theo giá hiệu lực/rank và tie-breaker ID | Trả danh sách đã sắp xếp. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Mặc định sắp xếp theo `display_rank` / liên quan.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (`sort` không nằm trong danh sách cho phép):** Trả `400 INVALID_QUERY`.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-SRH-06`: tie-breaker ổn định tránh nhảy trang.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`.
20. **UI Route / Screen liên quan:** `frontend/src/app/catalog/page.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products?sort=...`
22. **Database Tables liên quan:** `product`, `sku_price`
23. **Ghi chú / Khoảng trống:** Đã kiểm tra trong `CatalogQueryTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `D04`.

---

### D05: Xem gợi ý tự động (Autocomplete) & sửa lỗi chính tả

1. **Use Case ID:** `D05`
2. **Tên Use Case:** Xem gợi ý tự động (Autocomplete) & sửa lỗi chính tả
3. **Nhóm chức năng / Package:** UC-04: Danh mục, Tìm kiếm & Bộ lọc
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-SRH-02`, `FR-SRH-03`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Hiển thị gợi ý sản phẩm, danh mục khi khách gõ từ khóa và hỗ trợ từ đồng nghĩa/sửa lỗi chính tả có kiểm soát.
11. **Trigger (Sự kiện kích hoạt):** Khách gõ từ 2 ký tự trở lên vào ô tìm kiếm.
12. **Preconditions (Tiền điều kiện):** Dịch vụ tìm kiếm gợi ý hoạt động.
13. **Postconditions — Thành công:** Hiển thị danh sách gợi ý nhanh dưới thanh tìm kiếm.
14. **Postconditions — Thất bại:** Không ảnh hưởng việc nhấn Enter tìm kiếm chuẩn.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách gõ từ khóa | Frontend debounce và gọi API gợi ý. |
| 2 | Backend trả danh mục, từ khóa phổ biến và sản phẩm gợi ý | Hiển thị dropdown chọn nhanh. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Truy vấn 0 kết quả):** Ghi nhận vào log zero-result cho Admin (`FR-SRH-03`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Timeout):** Ẩn dropdown im lặng.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-SRH-02`, `FR-SRH-03`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-04`.
20. **UI Route / Screen liên quan:** Dự kiến: `Header.tsx`
21. **API Endpoint liên quan:** Dự kiến: `GET /api/v1/products/suggestions`
22. **Database Tables liên quan:** Dự kiến: `search_synonym`, `search_zero_result_log`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `D05`.

---

### D06: Lưu sản phẩm vào danh sách yêu thích (Wishlist)

1. **Use Case ID:** `D06`
2. **Tên Use Case:** Lưu sản phẩm vào danh sách yêu thích (Wishlist)
3. **Nhóm chức năng / Package:** UC-04: Danh mục, Tìm kiếm & Bộ lọc
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Low
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-SRH-10`, `FR-CAR-08`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng đã đăng nhập lưu/bỏ lưu sản phẩm hoặc SKU vào danh sách yêu thích và chuyển sang giỏ hàng.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn biểu tượng trái tim trên Product Card hoặc PDP.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập.
13. **Postconditions — Thành công:** Lưu mục yêu thích gắn với `customer_id`.
14. **Postconditions — Thất bại:** Chưa đăng nhập gợi ý đăng nhập.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhấn lưu yêu thích | Gửi API thêm vào wishlist. |
| 2 | Hệ thống lưu và cập nhật trạng thái nút | Khách xem lại tại `/account/wishlist`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Chuyển từ Wishlist sang Cart):** Thêm trực tiếp vào giỏ hàng.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Chưa đăng nhập):** Điều hướng `/login`.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-SRH-10`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** Dự kiến: `/account/wishlist`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/account/wishlist`
22. **Database Tables liên quan:** Dự kiến: `wishlist_item`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `D06`.

---

## Nhóm E: Chi tiết Sản phẩm & Giải mã SKU (UC-05)

### E01: Xem chi tiết sản phẩm, thông số và thư viện ảnh

1. **Use Case ID:** `E01`
2. **Tên Use Case:** Xem chi tiết sản phẩm, thông số và thư viện ảnh
3. **Nhóm chức năng / Package:** UC-05: Chi tiết sản phẩm & SKU
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-PDP-01`, `FR-PDP-05`, `FR-PDP-07`, `FE-03`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Người dùng xem trang chi tiết sản phẩm `/products/{slug}` gồm tên, mô tả, bộ ảnh WebP, bảng kích thước sử dụng/đóng gói, trọng lượng và danh sách biến thể.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn vào một sản phẩm từ trang chủ hoặc `/catalog`.
12. **Preconditions (Tiền điều kiện):** Sản phẩm có `status = 'PUBLISHED'`.
13. **Postconditions — Thành công:** Hiển thị đầy đủ thông tin PDP, bao gồm ảnh mặc định và thông tin SKU đang chọn.
14. **Postconditions — Thất bại:** Slug không tồn tại hoặc `DRAFT`/`ARCHIVED` trả `404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở `/products/{slug}` | Frontend gọi `GET /api/v1/products/{slug}`. |
| 2 | `CatalogService.detail()` tải thông tin sản phẩm, ảnh, thuộc tính và giá/ATP | Kiểm tra sản phẩm `PUBLISHED`. |
| 3 | Hiển thị PDP | Render `Gallery.tsx`, `VariantSelector.tsx`, thông số kích thước và nút thêm giỏ. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Mở kèm `?sku=<uuid>`):** Gọi `E02` giải mã đúng SKU đó.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Sản phẩm `DRAFT` hoặc không tồn tại):** Trả `404 PRODUCT_NOT_FOUND`.
18. **Business Rules (Quy tắc nghiệp vụ):** Không bao giờ hiển thị số lượng tồn kho chính xác (`on_hand`/`ATP` số học).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-01`, `NFR-A11Y-03` (alt text đầy đủ).
20. **UI Route / Screen liên quan:** `frontend/src/app/products/[slug]/page.tsx`, `Gallery.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products/{slug}` (`CatalogController.detail`)
22. **Database Tables liên quan:** `product`, `sku`, `product_media`, `product_attribute`, `product_attribute_value`, `sku_price`, `inventory_balance`
23. **Ghi chú / Khoảng trống:** `MG-CATALOG-30_FINAL.md`: 30/30 PDP tải ảnh hợp lệ, 0 ảnh lỗi.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `E01`.

---

### E02: Chọn biến thể thuộc tính và giải mã chính xác SKU

1. **Use Case ID:** `E02`
2. **Tên Use Case:** Chọn biến thể thuộc tính và giải mã chính xác SKU
3. **Nhóm chức năng / Package:** UC-05: Chi tiết sản phẩm & SKU
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-PDP-02`, `BR-CAT-03`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách chọn các thuộc tính (như Màu sắc, Chất liệu) trên `VariantSelector`; hệ thống giải mã đúng 1 `skuId` duy nhất và không tự ý thay thế bằng SKU khác nếu tổ hợp không khả dụng.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn chọn tùy chọn thuộc tính trên PDP hoặc truy cập `?sku=<uuid>`.
12. **Preconditions (Tiền điều kiện):** PDP đang mở với ma trận thuộc tính SKU.
13. **Postconditions — Thành công:** Cập nhật `selectedSkuId`, ảnh SKU (nếu có), giá, kích thước và URL `?sku=...`.
14. **Postconditions — Thất bại:** Nếu `?sku=` ngừng bán/không thuộc sản phẩm, trả `selectionNotice = SKU_UNAVAILABLE` và khóa nút mua.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn tổ hợp thuộc tính trên `VariantSelector` | Đối chiếu với danh sách SKU của sản phẩm. |
| 2 | Cập nhật URL `?sku={skuId}` hoặc yêu cầu dữ liệu chi tiết | `CatalogService.detail()` giải mã đúng SKU được chọn. |
| 3 | Kiểm tra hiệu lực SKU | Nếu SKU `ACTIVE`, cập nhật giá, ảnh và kích thước đóng gói; nếu không, gắn `SKU_UNAVAILABLE`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Sản phẩm chỉ có 1 SKU):** Tự động chọn SKU duy nhất đó.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (URL `?sku=` sai định dạng UUID):** Trả `400 INVALID_QUERY` (`CatalogQueryTest`).
- **E2 (SKU đã ngừng bán `DISCONTINUED`):** Không fallback sang SKU khác (`CatalogIntegrationTest`).
18. **Business Rules (Quy tắc nghiệp vụ):** Không bao giờ tự động thay thế biến thể khách đã chọn bằng biến thể khác khi không có hàng.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-UX-02`.
20. **UI Route / Screen liên quan:** `frontend/src/components/catalog/VariantSelector.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products/{slug}?sku={skuId}`
22. **Database Tables liên quan:** `sku`, `sku_option_value`, `product_media`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CatalogIntegrationTest.resolvesExactSkuAndNeverSubstitutesUnavailableSelection`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `E02`.

---

### E03: Kiểm tra trạng thái tồn kho định tính và giá hiệu lực

1. **Use Case ID:** `E03`
2. **Tên Use Case:** Kiểm tra trạng thái tồn kho định tính và giá hiệu lực
3. **Nhóm chức năng / Package:** UC-05: Chi tiết sản phẩm & SKU
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-PDP-03`, `BR-PRC-01`, `BR-INV-01`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Hệ thống tính toán đơn giá hiệu lực tại thời điểm hiện tại (`[effective_from, effective_to)`) và nhãn tồn định tính (`AVAILABLE`, `LOW_STOCK`, `OUT_OF_STOCK`, `MADE_TO_ORDER`) mà không lộ số tồn chính xác.
11. **Trigger (Sự kiện kích hoạt):** Bao gồm (`<<include>>`) trong `E02` mỗi khi hiển thị hoặc đổi SKU.
12. **Preconditions (Tiền điều kiện):** Đã xác định `skuId`.
13. **Postconditions — Thành công:** Hiển thị giá VND hoặc trạng thái chưa có giá (`unavailable`), kèm nhãn tồn định tính.
14. **Postconditions — Thất bại:** SKU thiếu giá trả trạng thái `unavailable` (không hiển thị 0đ) và khóa nút thêm giỏ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | `PricingService.currentPrices('storefront', now)` đọc bảng giá | Kiểm tra nửa khoảng `[effective_from, effective_to)`. |
| 2 | `InventoryService.availableToPromise()` tính `ATP = on_hand - reserved - blocked` | Gọi `availability()` ánh xạ thành nhãn định tính. |
| 3 | Trả về DTO | Tuyệt đối ẩn `onHand`, `reserved`, `blocked`, `availableToPromise` khỏi JSON trả về. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (`1 <= ATP <= 3`):** Hiển thị nhãn `LOW_STOCK` ('Sắp hết hàng').
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Chưa có giá hiệu lực):** Trả `price = null` thay vì 0 VND (`CatalogIntegrationTest`).
18. **Business Rules (Quy tắc nghiệp vụ):** Giá 0đ không bao giờ được suy diễn từ thiếu bảng giá.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06` (không lộ dữ liệu nội bộ kho).
20. **UI Route / Screen liên quan:** `frontend/src/app/products/[slug]/page.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/products/{slug}`
22. **Database Tables liên quan:** `sku_price`, `inventory_balance`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CatalogIntegrationTest.returnsUnavailablePriceRatherThanZeroAndOmitsRawInventory`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `E03`.

---

### E04: Chia sẻ liên kết giữ lựa chọn SKU (?sku=)

1. **Use Case ID:** `E04`
2. **Tên Use Case:** Chia sẻ liên kết giữ lựa chọn SKU (?sku=)
3. **Nhóm chức năng / Package:** UC-05: Chi tiết sản phẩm & SKU
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Low
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-PDP-10`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khi người dùng sao chép hoặc chia sẻ URL `/products/{slug}?sku={skuId}`, người mở link sẽ thấy đúng biến thể SKU đã chọn.
11. **Trigger (Sự kiện kích hoạt):** Người dùng sao chép URL trình duyệt sau khi chọn biến thể.
12. **Preconditions (Tiền điều kiện):** URL có chứa query `?sku={skuId}`.
13. **Postconditions — Thành công:** Trang PDP mở lên đúng SKU trong query param.
14. **Postconditions — Thất bại:** Nếu SKU sau đó ngừng bán, hiển thị thông báo `SKU_UNAVAILABLE`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng sao chép URL từ thanh địa chỉ | URL chứa `?sku=<uuid>`. |
| 2 | Người nhận mở URL | Frontend/Backend đọc `sku` query và giải mã qua `E02`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Luôn đồng bộ query URL khi đổi biến thể.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (SKU không còn hợp lệ):** Báo `SKU_UNAVAILABLE`.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-PDP-10`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEO-01` (canonical URL chuẩn về product).
20. **UI Route / Screen liên quan:** `VariantSelector.tsx`, `/products/[slug]`
21. **API Endpoint liên quan:** `GET /api/v1/products/{slug}?sku=...`
22. **Database Tables liên quan:** `product`, `sku`
23. **Ghi chú / Khoảng trống:** Hoạt động đồng bộ qua URL query.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `E04`.

---

### E05: Ước tính phí và lịch giao lắp theo khu vực trên PDP

1. **Use Case ID:** `E05`
2. **Tên Use Case:** Ước tính phí và lịch giao lắp theo khu vực trên PDP
3. **Nhóm chức năng / Package:** UC-05: Chi tiết sản phẩm & SKU
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-PDP-04`, `OBJ-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng nhập tỉnh/thành, quận/huyện ngay trên PDP để nhận ước tính phí vận chuyển, phí lắp đặt và ngày giao dự kiến.
11. **Trigger (Sự kiện kích hoạt):** Khách chọn khu vực trong widget ước tính giao hàng trên PDP.
12. **Preconditions (Tiền điều kiện):** SKU có thông tin kích thước/trọng lượng và quy tắc vùng giao hàng.
13. **Postconditions — Thành công:** Hiển thị phí giao/lắp ước tính và khung ngày dự kiến.
14. **Postconditions — Thất bại:** Ngoài vùng chuẩn hiển thị thông báo cần báo giá thủ công.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn Tỉnh/Thành, Phường/Xã trên PDP | Gọi API ước tính phí giao lắp theo SKU và địa bàn. |
| 2 | Hiển thị kết quả ước tính | Cập nhật phí và khoảng thời gian dự kiến. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Hàng đặt làm `made_to_order`):** Cộng thêm `lead_time` sản xuất.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Khu vực chưa có biểu phí tự động):** Hiển thị hướng dẫn liên hệ.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-SHP-01`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`.
20. **UI Route / Screen liên quan:** Dự kiến: PDP delivery estimator widget
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/shipping/estimate`
22. **Database Tables liên quan:** Dự kiến: `shipping_zone`, `shipping_rate_rule`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `E05`.

---

### E06: Xem đánh giá và xếp hạng sao sản phẩm

1. **Use Case ID:** `E06`
2. **Tên Use Case:** Xem đánh giá và xếp hạng sao sản phẩm
3. **Nhóm chức năng / Package:** UC-05: Chi tiết sản phẩm & SKU
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-PDP-08`, `FR-REV-06`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Hiển thị điểm đánh giá trung bình, phân bố sao (1-5) và danh sách bình luận đã được duyệt (kèm nhãn 'Đã mua hàng').
11. **Trigger (Sự kiện kích hoạt):** Khách cuộn xuống mục Đánh giá trên PDP.
12. **Preconditions (Tiền điều kiện):** Sản phẩm có các review ở trạng thái `APPROVED`.
13. **Postconditions — Thành công:** Hiển thị rating aggregate và danh sách review phân trang.
14. **Postconditions — Thất bại:** Chưa có đánh giá hiển thị trạng thái rỗng.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách xem mục Đánh giá trên PDP | Tải danh sách review đã duyệt và số liệu tổng hợp. |
| 2 | Lọc theo số sao hoặc có ảnh | Cập nhật danh sách hiển thị. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Mặc định sắp xếp mới nhất.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Lỗi tải review):** Không làm lỗi phần thông tin mua hàng chính của PDP.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-REV-01`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-01`.
20. **UI Route / Screen liên quan:** Dự kiến: PDP Reviews section
21. **API Endpoint liên quan:** Dự kiến: `GET /api/v1/products/{slug}/reviews`
22. **Database Tables liên quan:** Dự kiến: `product_review`, `product_rating_summary`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `E06`.

---

## Nhóm F: Quản lý Giỏ hàng (UC-06 / MG-015)

### F01: Xem giỏ hàng và tính lại giá/tồn từ server

1. **Use Case ID:** `F01`
2. **Tên Use Case:** Xem giỏ hàng và tính lại giá/tồn từ server
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-CAR-01`, `FR-CAR-04`, `BR-CAR-01`, `BR-PRC-01`, `BR-INV-01`, `FE-04`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có (Pricing & Inventory nội bộ)
10. **Mô tả ngắn gọn:** Hiển thị danh sách sản phẩm trong giỏ hàng kèm đơn giá hiện hành, thành tiền, nhãn tồn định tính và cảnh báo thay đổi do server tính lại theo thời gian thực.
11. **Trigger (Sự kiện kích hoạt):** Khách mở `/cart` hoặc mini-cart.
12. **Preconditions (Tiền điều kiện):** Khách có JWT hợp lệ hoặc cookie `MG_CART` (hoặc chưa có giỏ).
13. **Postconditions — Thành công:** Trả DTO giỏ hàng đã reprice, cập nhật `last_seen_unit_price`, gia hạn TTL (`14 ngày` Guest / `30 ngày` Customer), không giữ tồn kho.
14. **Postconditions — Thất bại:** Cookie `MG_CART` không hợp lệ/không tồn tại trả `404 CART_NOT_FOUND` (frontend tự tạo giỏ mới).
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `GET /api/v1/cart` kèm JWT hoặc cookie `MG_CART` | `CartController.get()` chuyển tới `CartService.get()`. |
| 2 | `CartService.get()` xác định hoặc khởi tạo giỏ hàng | Nếu giỏ quá hạn (`expires_at <= now`), đánh dấu `EXPIRED` và tạo giỏ mới. |
| 3 | Truy vấn `cart_item`, `PricingService` và `InventoryService` | So sánh giá hiện hành với `last_seen_unit_price` để gắn cảnh báo `PRICE_UPDATED` nếu chênh lệch. |
| 4 | Tính `subtotal`, `totalItems`, `canCheckout` và trả `200 OK` | Header `Cache-Control: no-store`; cập nhật `last_seen_unit_price` và `expires_at`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Giỏ hàng rỗng):** Trả `items: []`, `canCheckout: false`.
- **A2 (Giá sản phẩm thay đổi):** Gắn cảnh báo `PRICE_UPDATED` và hiển thị giá cũ gạch ngang.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Có dòng hết hàng/ngừng bán/thiếu giá):** `canCheckout = false`, khóa nút Checkout.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-CAR-01`: Giỏ hàng chỉ lưu ý định mua, không khóa giá hay giữ tồn kho.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`, `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `frontend/src/app/cart/page.tsx`, `CartPage.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/cart` (`CartController.get`)
22. **Database Tables liên quan:** `cart`, `cart_item`, `sku`, `sku_price`, `inventory_balance`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CartIntegrationTest.repricesFromDatabaseAndReportsChangedPrice`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F01`.

---

### F02: Thêm SKU vào giỏ hàng

1. **Use Case ID:** `F02`
2. **Tên Use Case:** Thêm SKU vào giỏ hàng
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-CAR-01`, `FR-CAR-02`, `FR-CAR-09`, `FR-PDP-06`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Thêm một SKU hợp lệ cùng số lượng từ PDP vào giỏ hàng hiện tại, cộng dồn nếu SKU đã tồn tại.
11. **Trigger (Sự kiện kích hoạt):** Khách chọn số lượng trên PDP và nhấn 'Thêm vào giỏ hàng'.
12. **Preconditions (Tiền điều kiện):** Sản phẩm `PUBLISHED`, SKU `ACTIVE`, không phải `transfer`, có giá hiệu lực và đủ ATP; có CSRF token.
13. **Postconditions — Thành công:** Tạo hoặc cộng dồn `cart_item`, reprice toàn giỏ (`F01`), cấp cookie `MG_CART` nếu Guest chưa có.
14. **Postconditions — Thất bại:** Vi phạm số lượng (`1..10`, `<= max_per_order`, `<= ATP`), quá 50 dòng hoặc gửi kèm trường giá giả mạo trả `400`/`404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `POST /api/v1/cart/items` (`{skuId, quantity}`) | `CartController.add()` kiểm tra CSRF, rate limit (60/phút) và schema JSON chặt. |
| 2 | `CartService.add()` kiểm tra SKU, giá và ATP | Từ chối nếu có trường lạ (như `price`, `total`) hoặc số lượng vượt giới hạn. |
| 3 | Lưu `cart_item` và gọi quy trình reprice `F01` | Trả `200 OK` kèm DTO giỏ hàng mới nhất. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (SKU đã có trong giỏ):** Cộng dồn số lượng và kiểm tra lại giới hạn.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu CSRF):** Trả `403`.
- **E2 (Vượt giới hạn/hết hàng):** Trả `400 QUANTITY_UNAVAILABLE` / `CART_LIMIT_REACHED`.
18. **Business Rules (Quy tắc nghiệp vụ):** Chặn `price tampering` ở tầng deserialization JSON (`CartIntegrationTest`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-03` (cart write p95 <= 800ms), `NFR-SEC-08`, `NFR-SEC-13`.
20. **UI Route / Screen liên quan:** `VariantSelector.tsx`, `CartPage.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/cart/items` (`CartController.add`)
22. **Database Tables liên quan:** `cart`, `cart_item`, `sku`, `sku_price`, `inventory_balance`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CartIntegrationTest` (12/12 PASS).
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F02`.

---

### F03: Cập nhật số lượng dòng hàng trong giỏ

1. **Use Case ID:** `F03`
2. **Tên Use Case:** Cập nhật số lượng dòng hàng trong giỏ
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-CAR-01`, `FR-CAR-04`, `FR-CAR-09`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Thay đổi số lượng của một dòng `cart_item` hiện có trong giỏ và tính lại tổng tiền.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn `+`/`-` hoặc nhập số lượng mới tại `/cart`.
12. **Preconditions (Tiền điều kiện):** `itemId` thuộc giỏ hàng của người dùng hiện tại; số lượng nguyên `1..min(10, max_per_order)` và `<= ATP`.
13. **Postconditions — Thành công:** Cập nhật `cart_item.quantity` và trả về giỏ hàng đã reprice (`F01`).
14. **Postconditions — Thất bại:** Vượt ATP hoặc `itemId` của người khác trả `400`/`404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `PATCH /api/v1/cart/items/{itemId}` (`{quantity}`) | `CartController.update()` kiểm tra CSRF, rate limit và schema JSON. |
| 2 | `CartService.update()` kiểm tra quyền sở hữu dòng và ATP | Cập nhật số lượng trong `cart_item`. |
| 3 | Reprice toàn giỏ (`F01`) và trả kết quả | Trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Nếu muốn giảm về 0, người dùng chọn xóa dòng (`F04`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Số lượng thập phân/chuỗi/<=0):** Trả `400 INVALID_CART_REQUEST`.
18. **Business Rules (Quy tắc nghiệp vụ):** Không thay đổi `inventory_balance`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-03`.
20. **UI Route / Screen liên quan:** `CartPage.tsx` (`/cart`)
21. **API Endpoint liên quan:** `PATCH /api/v1/cart/items/{id}` (`CartController.update`)
22. **Database Tables liên quan:** `cart`, `cart_item`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CartIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F03`.

---

### F04: Xóa từng dòng hoặc làm trống giỏ hàng

1. **Use Case ID:** `F04`
2. **Tên Use Case:** Xóa từng dòng hoặc làm trống giỏ hàng
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-CAR-01`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Xóa một dòng sản phẩm khỏi giỏ hàng hoặc xóa toàn bộ các dòng trong giỏ.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Xóa' trên 1 dòng hoặc 'Xóa toàn bộ giỏ hàng' tại `/cart`.
12. **Preconditions (Tiền điều kiện):** Có giỏ hàng đang hoạt động.
13. **Postconditions — Thành công:** Xóa `cart_item` tương ứng và trả giỏ hàng đã reprice (`F01`).
14. **Postconditions — Thất bại:** `itemId` không thuộc giỏ hiện tại trả `404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `DELETE /api/v1/cart/items/{id}` hoặc `DELETE /api/v1/cart` | `CartController` kiểm tra CSRF và rate limit. |
| 2 | `CartService.remove()` hoặc `clear()` xóa dòng trong DB | Gọi lại quy trình `F01` và trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Xóa hết):** Trả `items: []`, `subtotal: '0'`, `canCheckout: false`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (`itemId` không tồn tại trong giỏ của user):** Trả `404`.
18. **Business Rules (Quy tắc nghiệp vụ):** Cho phép xóa cả các dòng đang bị `OUT_OF_STOCK` hoặc `DISCONTINUED` để mở khóa Checkout.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-03`.
20. **UI Route / Screen liên quan:** `CartPage.tsx` (`/cart`)
21. **API Endpoint liên quan:** `DELETE /api/v1/cart/items/{id}`, `DELETE /api/v1/cart`
22. **Database Tables liên quan:** `cart`, `cart_item`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CartIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F04`.

---

### F05: Hợp nhất giỏ hàng khách vào giỏ tài khoản

1. **Use Case ID:** `F05`
2. **Tên Use Case:** Hợp nhất giỏ hàng khách vào giỏ tài khoản
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-CAR-03`, `DEC-042`, `DEC-043`, `DEC-044`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Hợp nhất các dòng từ giỏ Guest (`MG_CART`) vào giỏ Customer khi đăng nhập, theo quy tắc cộng dồn kẹp trần (`<= min(10, max_per_order)`), giữ cả item lỗi và đảm bảo idempotent.
11. **Trigger (Sự kiện kích hoạt):** Client gọi `POST /api/v1/cart/merge` sau đăng nhập.
12. **Preconditions (Tiền điều kiện):** User đã xác thực JWT (`customerId != null`) và có cookie `MG_CART`.
13. **Postconditions — Thành công:** Giỏ Guest chuyển `status = 'MERGED'`, `merged_into_cart_id` trỏ về giỏ Customer, xóa cookie `MG_CART`.
14. **Postconditions — Thất bại:** Chưa đăng nhập trả `401 UNAUTHENTICATED`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `POST /api/v1/cart/merge` kèm JWT và `MG_CART` | `CartService.merge()` kiểm tra `customer != null`. |
| 2 | Khóa giỏ Customer (`FOR UPDATE`) và đọc giỏ Guest | Nếu giỏ Guest đã `MERGED` trước đó, trả kết quả hiện tại (idempotent replay). |
| 3 | Cộng dồn từng dòng SKU sang giỏ Customer | Kẹp số lượng tối đa theo `min(10, max_per_order)` và gắn `QUANTITY_CLAMPED_TO_LIMIT` nếu bị kẹp. |
| 4 | Đánh dấu giỏ Guest `MERGED` và xóa cookie `MG_CART` | Reprice giỏ Customer và trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Replay yêu cầu merge):** Không nhân đôi số lượng.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu JWT):** Trả `401 UNAUTHENTICATED` (`CartIntegrationTest.mergeRequiresAuthentication`).
18. **Business Rules (Quy tắc nghiệp vụ):** Giữ lại cả dòng hết hàng/ngừng bán trong giỏ sau merge để khách biết (`CartIntegrationTest`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-03`.
20. **UI Route / Screen liên quan:** `AuthForm.tsx`, `cart-api.ts`
21. **API Endpoint liên quan:** `POST /api/v1/cart/merge` (`CartController.merge`)
22. **Database Tables liên quan:** `cart`, `cart_item`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CartIntegrationTest.mergesSameSkuDeterministicallyAndReplayDoesNotDuplicate`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F05`.

---

### F06: Dọn dẹp giỏ hàng hết hạn định kỳ

1. **Use Case ID:** `F06`
2. **Tên Use Case:** Dọn dẹp giỏ hàng hết hạn định kỳ
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Định kỳ (Scheduler)
7. **Tham chiếu SRS:** `FR-CAR-09`, `DR-01`
8. **Actor chính:** Bộ lập lịch hệ thống (`CartMaintenance`)
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Tác vụ nền định kỳ đánh dấu hết hạn các giỏ hàng quá `expires_at` và xóa các giỏ ngủ đông hết hạn lâu ngày mà không đụng vào giỏ đang hoạt động.
11. **Trigger (Sự kiện kích hoạt):** Bộ lập lịch Spring (`@Scheduled`) kích hoạt `CartMaintenance.cleanup()`.
12. **Preconditions (Tiền điều kiện):** Có bản ghi `cart` quá hạn.
13. **Postconditions — Thành công:** Chuyển `status = 'EXPIRED'` và dọn các giỏ hết hạn quá ngưỡng lưu giữ.
14. **Postconditions — Thất bại:** Không ảnh hưởng giỏ `ACTIVE` hoặc đơn hàng đã tạo.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Scheduler gọi `CartMaintenance.cleanup()` | Truy vấn các giỏ `ACTIVE` có `expires_at <= now()`. |
| 2 | Đánh dấu `EXPIRED` và xóa giỏ ngủ đông quá hạn | Bảo toàn toàn vẹn khóa ngoại `commerce_order.cart_id ON DELETE SET NULL`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có giỏ quá hạn):** Kết thúc nhanh không ghi DB.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Lỗi DB tạm thời):** Ghi log và thử lại ở chu kỳ kế tiếp.
18. **Business Rules (Quy tắc nghiệp vụ):** Chỉ dọn giỏ ngủ đông hết hạn, không xóa giỏ còn hạn.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-06`.
20. **UI Route / Screen liên quan:** Không có (tác vụ nền)
21. **API Endpoint liên quan:** Nội bộ `CartMaintenance.cleanup()`
22. **Database Tables liên quan:** `cart`, `cart_item`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CartIntegrationTest.cleanupExpiresAndPurgesOnlyDormantCarts`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F06`.

---

### F07: Áp dụng / gỡ mã giảm giá (Voucher)

1. **Use Case ID:** `F07`
2. **Tên Use Case:** Áp dụng / gỡ mã giảm giá (Voucher)
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-CAR-05`, `BR-PRM-01`, `BR-PRM-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách nhập mã giảm giá trên giỏ hàng/checkout để kiểm tra điều kiện áp dụng, giảm trừ tạm tính và cho phép gỡ/thay mã.
11. **Trigger (Sự kiện kích hoạt):** Khách nhập mã voucher và nhấn Áp dụng.
12. **Preconditions (Tiền điều kiện):** Chương trình khuyến mãi/voucher đang hiệu lực và còn quota.
13. **Postconditions — Thành công:** Hiển thị số tiền giảm dự kiến và tổng sau giảm.
14. **Postconditions — Thất bại:** Mã hết hạn/hết lượt/không đủ điều kiện hiển thị lý do cụ thể.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập mã voucher | Gửi API kiểm tra và gắn mã vào giỏ. |
| 2 | Hệ thống kiểm tra thời gian, quota, giá trị tối thiểu và quy tắc cộng dồn | Tính lại số tiền giảm. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Gỡ voucher):** Khôi phục giá gốc.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Không hợp lệ):** Trả mã lỗi khuyến mãi rõ ràng.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-PRM-02`: Mặc định không cộng dồn 2 voucher.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-03`.
20. **UI Route / Screen liên quan:** Dự kiến: `/cart`, `/checkout`
21. **API Endpoint liên quan:** Dự kiến: `POST/DELETE /api/v1/cart/voucher`
22. **Database Tables liên quan:** Dự kiến: `promotion`, `voucher`, `voucher_redemption`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F07`.

---

### F08: Ước tính phí giao lắp trên giỏ hàng

1. **Use Case ID:** `F08`
2. **Tên Use Case:** Ước tính phí giao lắp trên giỏ hàng
3. **Nhóm chức năng / Package:** UC-06: Quản lý Giỏ hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-CAR-06`, `OBJ-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Cho phép khách ước tính phí giao hàng và lắp đặt cho toàn bộ giỏ hàng dựa trên địa bàn trước khi bước vào Checkout.
11. **Trigger (Sự kiện kích hoạt):** Khách chọn Tỉnh/Thành trên `/cart`.
12. **Preconditions (Tiền điều kiện):** Giỏ hàng có ít nhất 1 sản phẩm.
13. **Postconditions — Thành công:** Hiển thị phí giao/lắp ước tính theo trọng lượng/thể tích và khu vực.
14. **Postconditions — Thất bại:** Ngoài vùng chuẩn thông báo chuyển báo giá thủ công khi checkout.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn khu vực giao trên `/cart` | Gửi danh sách SKU và địa bàn tới bộ tính phí. |
| 2 | Trả phí ước tính | Cập nhật tổng ước tính trên UI. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Có sản phẩm `made_to_order`):** Cảnh báo tách đợt hoặc thời gian giao lâu hơn (`FR-CAR-07`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu dữ liệu vùng):** Hiển thị thông báo yêu cầu chọn lại.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-SHP-01`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`.
20. **UI Route / Screen liên quan:** Dự kiến: `/cart`
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/cart/shipping-estimate`
22. **Database Tables liên quan:** Dự kiến: `shipping_zone`, `shipping_rate_rule`
23. **Ghi chú / Khoảng trống:** Hiện tại Demo 01/12 áp dụng phí cố định `50.000 VND` ở bước Checkout Quote.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `F08`.

---

## Nhóm G: Checkout & Đặt hàng (UC-07 / Demo 01/12)

### G01: Nhập địa chỉ giao hàng và nhận báo giá Checkout

1. **Use Case ID:** `G01`
2. **Tên Use Case:** Nhập địa chỉ giao hàng và nhận báo giá Checkout
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-CHK-01`, `FR-CHK-02`, `FR-CHK-04`, `FR-CHK-05`, `FE-05`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Kiểm tra lại toàn bộ giỏ hàng trên server, xác nhận địa chỉ nhận hàng, tính `subtotal + shippingFee (50.000 VND demo) = total` và cấp `quoteToken` ký HMAC có hiệu lực 5 phút.
11. **Trigger (Sự kiện kích hoạt):** Khách mở `/checkout` hoặc cập nhật thông tin địa chỉ nhận hàng.
12. **Preconditions (Tiền điều kiện):** Giỏ hàng không rỗng và mọi dòng đều `fulfillment_type = 'stock'`, `ACTIVE`, có giá hiệu lực và đủ ATP.
13. **Postconditions — Thành công:** Trả `CheckoutDtos.Quote` gồm `items`, `subtotal`, `shippingFee`, `total`, `quoteToken`, `expiresAt` (+5 phút).
14. **Postconditions — Thất bại:** Giỏ rỗng/hết hàng/chưa hỗ trợ `made_to_order` trả `400`/`409`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập họ tên, SĐT, địa chỉ (`line1`, `ward`, `district`, `province`) tại `/checkout` | Frontend gửi `POST /api/v1/checkout/quote`. |
| 2 | `CheckoutService.quote()` đọc giỏ hàng, giá hiệu lực và ATP mới nhất | Kiểm tra mọi SKU sẵn kho và đủ số lượng. |
| 3 | Tính tiền và ký `quoteToken` HMAC | Cố định phí giao demo `50.000 VND`, gắn `cartFingerprint` và TTL 5 phút, trả `200 OK`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Khách đã đăng nhập chọn địa chỉ đã lưu):** Mở rộng `G02`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Giỏ thay đổi hoặc giá thay đổi trước khi đặt):** `quoteToken` sẽ bị từ chối với `QUOTE_CHANGED` ở bước tạo đơn.
18. **Business Rules (Quy tắc nghiệp vụ):** Server là nguồn chân lý duy nhất về giá và tổng tiền (`BR-CHK-01`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`, `NFR-UX-01`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/checkout/page.tsx`, `CheckoutPage.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/checkout/quote` (`CheckoutController.quote`)
22. **Database Tables liên quan:** `cart`, `cart_item`, `sku_price`, `inventory_balance`, `address`
23. **Ghi chú / Khoảng trống:** Phí giao hàng `50.000 VND` và chỉ hỗ trợ `stock` là giả định tạm thời Demo 01/12.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G01`.

---

### G02: Chọn địa chỉ đã lưu từ sổ địa chỉ

1. **Use Case ID:** `G02`
2. **Tên Use Case:** Chọn địa chỉ đã lưu từ sổ địa chỉ
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-CHK-02`, `FR-IDN-05`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng đã đăng nhập chọn nhanh một `savedAddressId` từ sổ địa chỉ cá nhân khi tính báo giá và tạo đơn.
11. **Trigger (Sự kiện kích hoạt):** Mở rộng (`<<extend>>`) từ `G01` khi khách đã đăng nhập có địa chỉ lưu sẵn.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập và có ít nhất 1 bản ghi trong `address`.
13. **Postconditions — Thành công:** Server kiểm tra `address.user_id = currentUserId` và sao chép snapshot địa chỉ vào báo giá/đơn hàng.
14. **Postconditions — Thất bại:** Dùng `savedAddressId` của người khác trả `404`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | `CheckoutPage` tải danh sách từ `GET /api/v1/account/addresses` | Hiển thị danh sách địa chỉ đã lưu để chọn. |
| 2 | Khách chọn 1 địa chỉ | Gửi `savedAddressId` trong `POST /api/v1/checkout/quote` và `POST /api/v1/orders`. |
| 3 | `CheckoutService` xác minh quyền sở hữu và snapshot địa chỉ | Các sửa đổi địa chỉ về sau không ảnh hưởng đơn đã đặt. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Địa chỉ không có `ward`):** Vẫn hợp lệ theo bản vá `DEMO-1201_FINAL.md`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (`savedAddressId` không thuộc user):** Trả `404`.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-CHK-02`: `shipping_snapshot` phải được đóng băng tại thời điểm đặt đơn.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `CheckoutPage.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/account/addresses`, `POST /api/v1/checkout/quote`
22. **Database Tables liên quan:** `address`, `commerce_order`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.savedAddressIsOwnedAndCopiedBeforeLaterAddressChanges`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G02`.

---

### G03: Chọn phương thức thanh toán và xác nhận điều khoản

1. **Use Case ID:** `G03`
2. **Tên Use Case:** Chọn phương thức thanh toán và xác nhận điều khoản
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-CHK-09`, `FR-PAY-01`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng chọn phương thức thanh toán (`COD` hoặc `SIMULATOR`) và chủ động tích chọn đồng ý điều khoản mua hàng/chính sách đổi trả (không chọn sẵn).
11. **Trigger (Sự kiện kích hoạt):** Bao gồm (`<<include>>`) trong `G04` trước khi gửi lệnh đặt hàng.
12. **Preconditions (Tiền điều kiện):** Đã có báo giá Checkout hợp lệ (`G01`).
13. **Postconditions — Thành công:** Xác nhận `paymentMethod` hợp lệ và `termsAccepted = true`.
14. **Postconditions — Thất bại:** `termsAccepted = false` bị từ chối cả ở UI lẫn Backend (`400`).
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn `COD` hoặc `SIMULATOR` | Giao diện hiển thị mô tả phương thức tương ứng. |
| 2 | Khách tự tay tích checkbox đồng ý điều khoản | Mở khóa nút 'Đặt hàng'. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Chưa tích điều khoản nhưng gửi API trực tiếp):** Backend từ chối `400` (`CheckoutIntegrationTest`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Chọn `SIMULATOR` khi profile không bật `qa`/`demo`):** Backend chặn.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-CHK-09`: checkbox điều khoản tuyệt đối không được pre-checked.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-A11Y-04`, `NFR-UX-04`.
20. **UI Route / Screen liên quan:** `CheckoutPage.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/orders` (`CreateInput.termsAccepted`, `paymentMethod`)
22. **Database Tables liên quan:** Lưu `payment_method` trên `commerce_order`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.apiRequiresCsrfTermsAndIdempotencyAndRejectsPriceOrEventTampering`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G03`.

---

### G04: Đặt hàng Idempotent và giữ tồn kho 15 phút

1. **Use Case ID:** `G04`
2. **Tên Use Case:** Đặt hàng Idempotent và giữ tồn kho 15 phút
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-CHK-07`, `FR-CHK-08`, `FR-CHK-10`, `BR-INV-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Tạo đơn hàng `commerce_order` + `order_item` (snapshot bất biến) trong transaction nhất quán với `Idempotency-Key`, khóa dòng `inventory_balance FOR UPDATE` để giữ tồn 15 phút (hoặc consume ngay nếu COD), và làm sạch giỏ hàng.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn nút 'Đặt hàng' tại `/checkout`.
12. **Preconditions (Tiền điều kiện):** Có `quoteToken` còn hạn, `Idempotency-Key`, `X-XSRF-TOKEN`, `termsAccepted = true`.
13. **Postconditions — Thành công:** Trả `201 Created` (hoặc `200 OK` nếu replay cùng `Idempotency-Key` + payload), lưu đơn và trả `guestAccessToken` nếu là Guest.
14. **Postconditions — Thất bại:** Khác payload cùng `Idempotency-Key` trả `409 IDEMPOTENCY_CONFLICT`; hết hàng cạnh tranh trả `409 STOCK_UNAVAILABLE`, ATP >= 0.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `POST /api/v1/orders` kèm `Idempotency-Key` & `X-XSRF-TOKEN` | `OrderController.create()` chuyển tới `CheckoutService.create()`. |
| 2 | Kiểm tra idempotency (`idempotency_scope`, `idempotency_key`) | Nếu đã có đơn cùng `request_hash`, trả `200 OK`; nếu khác payload, trả `409`. |
| 3 | Xác thực `quoteToken` & tính lại từ DB | Đảm bảo giá/giỏ không bị thay đổi kể từ lúc báo giá. |
| 4 | Lưu `commerce_order`, `order_item` và gọi `InventoryService.reserve()` | Khóa `inventory_balance FOR UPDATE`, kiểm tra `ATP >= qty`, tạo `inventory_reservation` (15 phút). |
| 5 | Khởi tạo thanh toán / consume COD & xóa `cart_item` | Ghi `order_event ('ORDER_CREATED')` và trả `201 Created`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Replay do double-click / mất mạng):** Trả về chính đơn hàng đã tạo (`200 OK`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (2 người mua cùng SKU cuối cùng):** Chỉ 1 giao dịch thành công, giao dịch còn lại nhận `409 STOCK_UNAVAILABLE` (`CheckoutConcurrencyTest`).
18. **Business Rules (Quy tắc nghiệp vụ):** Snapshot đơn hàng được bảo vệ bởi DB trigger `order_snapshot` và `order_item_snapshot` (`V5`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-03`, `NFR-REL-03`, `NFR-UX-04`.
20. **UI Route / Screen liên quan:** `CheckoutPage.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/orders` (`OrderController.create`)
22. **Database Tables liên quan:** `commerce_order`, `order_item`, `inventory_balance`, `inventory_reservation`, `payment_attempt`, `order_event`, `cart_item`
23. **Ghi chú / Khoảng trống:** Ghi nhận P1 hậu demo (`DEF-BE-03`): `guestAccessToken` cần chuyển sang CSPRNG thay vì dẫn xuất tất định.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G04`.

---

### G05: Giải phóng giữ tồn cho đơn quá hạn thanh toán

1. **Use Case ID:** `G05`
2. **Tên Use Case:** Giải phóng giữ tồn cho đơn quá hạn thanh toán
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Định kỳ (Scheduler)
7. **Tham chiếu SRS:** `FR-CHK-07`, `BR-INV-02`, `BR-INV-03`
8. **Actor chính:** Bộ lập lịch hệ thống (`OrderMaintenance`)
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Tác vụ nền định kỳ tìm các đơn `PENDING_PAYMENT` đã quá `reservation_expires_at` (15 phút) để giải phóng tồn kho giữ, đánh dấu đơn `EXPIRED` và hết hạn `payment_attempt`.
11. **Trigger (Sự kiện kích hoạt):** `OrderMaintenance.expire()` chạy theo lịch hoặc được gọi khi kiểm tra đơn.
12. **Preconditions (Tiền điều kiện):** Có đơn `order_status = 'PENDING_PAYMENT'`, `payment_status <> 'PAID'` và `reservation_expires_at <= now()`.
13. **Postconditions — Thành công:** Giảm `inventory_balance.reserved`, chuyển `inventory_reservation` -> `EXPIRED`, `commerce_order.order_status` -> `EXPIRED`, ghi `order_event`.
14. **Postconditions — Thất bại:** Không tác động đơn COD (`CONFIRMED`) hoặc đơn đã `PAID`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | `OrderMaintenance.expire()` gọi `OrderService.expireReservations()` | Truy vấn các đơn `PENDING_PAYMENT` quá hạn. |
| 2 | Khóa từng đơn (`FOR UPDATE`) và gọi `expireLocked()` | Giải phóng `inventory_reservation`, cập nhật `order_status = 'EXPIRED'` và ghi `order_event`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Đơn vừa được thanh toán thành công ngay trước khi khóa):** Bỏ qua an toàn nhờ khóa dòng và kiểm tra lại trạng thái.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Gọi giải phóng nhiều lần):** Idempotent, không trừ `reserved` hai lần (`CheckoutIntegrationTest`).
18. **Business Rules (Quy tắc nghiệp vụ):** Bản vá `DEMO-1201_FINAL.md` đảm bảo job chỉ nhắm vào `PENDING_PAYMENT`, không hủy nhầm đơn COD `CONFIRMED`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-06`, `NFR-REL-08`.
20. **UI Route / Screen liên quan:** Không có (tác vụ nền)
21. **API Endpoint liên quan:** Nội bộ `OrderService.expireReservations()`
22. **Database Tables liên quan:** `commerce_order`, `inventory_reservation`, `inventory_balance`, `payment_attempt`, `order_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.expiryReleasesExactlyOnceAndLateSuccessCannotConsumeReleasedStock`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G05`.

---

### G06: Nhập thông tin thang máy, tầng, lối vào và xuất VAT

1. **Use Case ID:** `G06`
2. **Tên Use Case:** Nhập thông tin thang máy, tầng, lối vào và xuất VAT
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-CHK-03`, `FR-CHK-06`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Thu thập điều kiện giao hàng nội thất cồng kềnh (số tầng, có thang máy hay thang bộ, kích thước cửa/hành lang, khung giờ giao lắp) và thông tin xuất hóa đơn VAT cá nhân/doanh nghiệp (MST).
11. **Trigger (Sự kiện kích hoạt):** Khách điền thông tin giao lắp và tùy chọn VAT trong bước Checkout.
12. **Preconditions (Tiền điều kiện):** Giỏ hàng có sản phẩm nội thất cần giao/lắp.
13. **Postconditions — Thành công:** Lưu thông tin điều kiện giao lắp và dữ liệu VAT vào đơn hàng.
14. **Postconditions — Thất bại:** MST sai định dạng báo lỗi trường.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập tầng, thang máy, ghi chú lối vào và chọn khung giờ | Hệ thống tính phụ phí bưng vác/lắp đặt nếu có. |
| 2 | Khách chọn xuất hóa đơn VAT và nhập tên công ty/MST | Validate và lưu snapshot hóa đơn. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không cần hóa đơn VAT):** Bỏ qua khối nhập MST.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Kích thước gói hàng vượt khả năng thang máy):** Cảnh báo cần khảo sát/báo giá thủ công.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-CHK-03`, `FR-CHK-06`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-A11Y-04`.
20. **UI Route / Screen liên quan:** Dự kiến: `/checkout` (bước giao lắp & hóa đơn)
21. **API Endpoint liên quan:** Dự kiến: mở rộng `POST /api/v1/checkout/quote` & `POST /api/v1/orders`
22. **Database Tables liên quan:** Dự kiến: `order_delivery_survey`, `order_invoice_info`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G06`.

---

### G07: Yêu cầu báo giá giao lắp thủ công (ngoài vùng chuẩn)

1. **Use Case ID:** `G07`
2. **Tên Use Case:** Yêu cầu báo giá giao lắp thủ công (ngoài vùng chuẩn)
3. **Nhóm chức năng / Package:** UC-07: Checkout & Đặt hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Medium
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-CHK-12`, `BR-SHP-02`, `OBJ-02`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khi hệ thống không thể báo phí giao lắp tự động (địa bàn xa, hàng quá khổ, điều kiện vận chuyển đặc biệt), chuyển đơn sang trạng thái chờ báo giá thủ công thay vì thu tiền sai.
11. **Trigger (Sự kiện kích hoạt):** Checkout Quote trả về không hỗ trợ báo giá tự động.
12. **Preconditions (Tiền điều kiện):** Giỏ hàng hợp lệ nhưng địa chỉ/SKU vượt quy tắc tính phí tự động.
13. **Postconditions — Thành công:** Tạo yêu cầu báo giá / đơn ở trạng thái chờ xác nhận phí từ CSKH/Vận hành; không thu tiền cuối.
14. **Postconditions — Thất bại:** Không áp dụng.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Hệ thống phát hiện không thể báo giá tự động | Hiển thị thông báo rõ ràng và nút gửi yêu cầu báo giá. |
| 2 | Khách xác nhận gửi yêu cầu | Tạo case cho bộ phận vận hành liên hệ báo phí. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Khách đổi địa chỉ về vùng chuẩn):** Quay lại luồng báo giá tự động `G01`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Không có):** Không được thu tiền tự động khi tổng tiền chưa xác định.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-CHK-12`: Tuyệt đối không thu tiền cuối khi tổng phí giao lắp chưa xác định.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-UX-02`.
20. **UI Route / Screen liên quan:** Dự kiến: `/checkout` (manual quote state)
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/checkout/manual-quotes`
22. **Database Tables liên quan:** Dự kiến: `manual_quote_request`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `G07`.

---

## Nhóm H: Thanh toán (UC-08)

### H01: Thanh toán khi nhận hàng (COD)

1. **Use Case ID:** `H01`
2. **Tên Use Case:** Thanh toán khi nhận hàng (COD)
3. **Nhóm chức năng / Package:** UC-08: Thanh toán
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-PAY-01`, `FR-PAY-11`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách chọn thanh toán tiền mặt khi nhận hàng (`COD`); đơn chuyển ngay `order_status = 'CONFIRMED'`, `payment_status = 'UNPAID'` và trừ tồn kho ngay trong phạm vi Demo 01/12.
11. **Trigger (Sự kiện kích hoạt):** Khách đặt hàng ở `G04` với `paymentMethod = 'COD'`.
12. **Preconditions (Tiền điều kiện):** Đơn hàng hợp lệ và còn đủ ATP.
13. **Postconditions — Thành công:** `order_status = 'CONFIRMED'`, `payment_status = 'UNPAID'`, tồn kho được `consume` ngay.
14. **Postconditions — Thất bại:** Hết hàng trả `409 STOCK_UNAVAILABLE`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn `COD` và đặt hàng | `CheckoutService.create()` tạo đơn với `CONFIRMED` / `UNPAID`. |
| 2 | Giữ và tiêu thụ tồn kho demo | Gọi `InventoryService.reserve()` rồi `InventoryService.consume()`. |
| 3 | Chuyển tới trang xác nhận | Hiển thị mã đơn hàng và trạng thái `CONFIRMED` / `UNPAID`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Thanh toán thực tế diễn ra khi giao hàng.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Hết tồn kho):** Rollback toàn bộ đơn.
18. **Business Rules (Quy tắc nghiệp vụ):** Trong Demo 01/12, COD `consume` ngay vì chưa có module Fulfillment; chưa áp dụng giới hạn giá trị COD (`FR-PAY-11`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-06`.
20. **UI Route / Screen liên quan:** `CheckoutPage.tsx`, `OrderDetail.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/orders` (`paymentMethod='COD'`)
22. **Database Tables liên quan:** `commerce_order`, `inventory_reservation`, `inventory_balance`, `order_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.quoteAndCodPersistServerAmountsSnapshotsAndIndependentStates`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `H01`.

---

### H02: Khởi tạo phiên thanh toán mô phỏng (Simulator)

1. **Use Case ID:** `H02`
2. **Tên Use Case:** Khởi tạo phiên thanh toán mô phỏng (Simulator)
3. **Nhóm chức năng / Package:** UC-08: Thanh toán
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-PAY-02`, `FE-06`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Hệ thống thanh toán mô phỏng
10. **Mô tả ngắn gọn:** Khi đặt hàng với `paymentMethod = 'SIMULATOR'`, hệ thống tạo `payment_attempt` (`PENDING`) kèm `provider_reference`, `expires_at` và `simulationToken` HMAC để hiển thị giao diện mô phỏng.
11. **Trigger (Sự kiện kích hoạt):** Khách đặt hàng ở `G04` với `paymentMethod = 'SIMULATOR'` hoặc thử lại `H04`.
12. **Preconditions (Tiền điều kiện):** Spring profile bật `qa` hoặc `demo`.
13. **Postconditions — Thành công:** Tạo `payment_attempt` (`PENDING`) và mở giao diện Simulator.
14. **Postconditions — Thất bại:** Ngoài profile `qa`/`demo`, endpoint mô phỏng không hoạt động.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | `CheckoutService.create()` gọi `PaymentService.initial(order)` | Sinh `provider_reference` duy nhất và chèn `payment_attempt (PENDING)`. |
| 2 | `OrderService.view()` sinh `simulationToken` HMAC | Ký gắn `attemptId`, `orderId`, `amount`, `currency`, `expiresAt`. |
| 3 | Giao diện hiển thị bảng chọn kết quả mô phỏng | Bao gồm `H03` để gửi sự kiện kết quả. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Người dùng đóng trình duyệt trước khi bấm mô phỏng):** Đơn vẫn ở `PENDING_PAYMENT` trong 15 phút và có thể quay lại thanh toán.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Profile không phải `qa`/`demo`):** Trả `404`/`400` (`PaymentProfileTest`).
18. **Business Rules (Quy tắc nghiệp vụ):** Không bao giờ tự giả lập kết quả thanh toán thành công ở frontend.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-01`, `NFR-UX-04`.
20. **UI Route / Screen liên quan:** `CheckoutPage.tsx`, `OrderDetail.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/orders`
22. **Database Tables liên quan:** `payment_attempt`, `commerce_order`
23. **Ghi chú / Khoảng trống:** Chỉ dùng cho Demo/QA, vô hiệu hóa trên production.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `H02`.

---

### H03: Xử lý sự kiện kết quả thanh toán đã ký (Idempotent)

1. **Use Case ID:** `H03`
2. **Tên Use Case:** Xử lý sự kiện kết quả thanh toán đã ký (Idempotent)
3. **Nhóm chức năng / Package:** UC-08: Thanh toán
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-PAY-03`, `FR-PAY-04`, `FR-PAY-05`, `BR-PAY-02`
8. **Actor chính:** Hệ thống thanh toán mô phỏng
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Tiếp nhận sự kiện `SUCCEEDED`, `FAILED` hoặc `CANCELLED` cho `attemptId`, xác thực quyền sở hữu + chữ ký HMAC `simulationToken` + `providerEventId` duy nhất và cập nhật đơn/tồn kho idempotent.
11. **Trigger (Sự kiện kích hoạt):** Bao gồm (`<<include>>`) từ `H02` khi Simulator gửi kết quả về backend.
12. **Preconditions (Tiền điều kiện):** Spring profile `qa`/`demo`; có `simulationToken` hợp lệ và `providerEventId`.
13. **Postconditions — Thành công:** Ghi `payment_event` (append-only); `SUCCEEDED` -> `consume` tồn & đơn `CONFIRMED`/`PAID`; `FAILED`/`CANCELLED` -> `release` giữ tồn.
14. **Postconditions — Thất bại:** Token giả mạo trả `403 PAYMENT_EVENT_UNVERIFIED`; replay `providerEventId` với payload khác trả `409 PAYMENT_EVENT_CONFLICT`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client/Simulator gửi `POST /api/v1/demo/payments/{attemptId}/events` | `DemoPaymentController.event()` gọi `PaymentService.event()`. |
| 2 | Khóa `payment_attempt` & `commerce_order`, xác thực quyền và `simulationToken` | Kiểm tra khớp chủ sở hữu, chữ ký HMAC, số tiền và tiền tệ. |
| 3 | Kiểm tra trùng lặp `providerEventId` | Nếu đã xử lý cùng `payload_hash`, trả `200 OK` (idempotent replay). |
| 4 | Ghi `payment_event` và chuyển trạng thái | Cập nhật `payment_attempt`, `commerce_order`, gọi `InventoryService.consume()` hoặc `release()` và ghi `order_event`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Replay 100 lần cùng `providerEventId`):** Chỉ trừ kho đúng 1 lần (`CheckoutIntegrationTest`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Attempt đã ở trạng thái kết thúc `SUCCEEDED`):** Chặn chuyển ngược trạng thái (`PAYMENT_TRANSITION_INVALID`).
- **E2 (Hậu demo `DEF-BE-04`):** Sự kiện `SUCCEEDED` đến muộn sau khi đơn `EXPIRED` hiện trả `200` im lặng chưa ghi event đối soát (đã ghi nhận bug P1).
18. **Business Rules (Quy tắc nghiệp vụ):** Trigger `payment_event_append_only` và `payment_attempt_history` bảo vệ tính bất biến lịch sử thanh toán.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-03`, `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `OrderDetail.tsx`
21. **API Endpoint liên quan:** `POST /api/v1/demo/payments/{attemptId}/events` (`DemoPaymentController.event`)
22. **Database Tables liên quan:** `payment_attempt`, `payment_event`, `commerce_order`, `inventory_reservation`, `inventory_balance`, `order_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.verifiedSuccessAndRepeatedEventsConsumeExactlyOnce`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `H03`.

---

### H04: Thử thanh toán lại cho đơn chưa thanh toán

1. **Use Case ID:** `H04`
2. **Tên Use Case:** Thử thanh toán lại cho đơn chưa thanh toán
3. **Nhóm chức năng / Package:** UC-08: Thanh toán
4. **Trạng thái triển khai:** `IMPLEMENTED — DEMO ONLY`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-PAY-02`, `FR-CHK-10`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Cho phép khách tạo `payment_attempt` mới cho đơn hàng `SIMULATOR` chưa thanh toán (sau khi lần trước `FAILED` hoặc `CANCELLED`), tái giữ tồn kho và thực hiện thanh toán lại.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Thanh toán lại' tại trang chi tiết đơn hàng `/orders/{orderNumber}`.
12. **Preconditions (Tiền điều kiện):** Đơn thuộc sở hữu người yêu cầu, phương thức `SIMULATOR`, chưa `PAID`, còn đủ ATP; có `Idempotency-Key`.
13. **Postconditions — Thành công:** Tái giữ tồn (`InventoryService.reserve`), tạo `payment_attempt` `PENDING` mới kèm `simulationToken` mới.
14. **Postconditions — Thất bại:** Đơn đã `PAID` hoặc hết hàng trả `409`; replay `Idempotency-Key` trả trạng thái hiện tại (`200`).
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client gửi `POST /api/v1/orders/{number}/payments` kèm `Idempotency-Key` | `PaymentController.retry()` gọi `PaymentService.retry()`. |
| 2 | Xác thực chủ sở hữu và khóa đơn hàng | Kiểm tra idempotency theo `(order_id, idempotency_key)`. |
| 3 | Tái giữ tồn kho và tạo `payment_attempt` mới | Ghi `order_event ('PAYMENT_RETRY_CREATED')` và trả `OrderDtos.Order`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Replay cùng `Idempotency-Key`):** Trả lại attempt đã tạo không sinh thêm attempt mới.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Không đủ ATP khi tái giữ tồn):** Trả `409 STOCK_UNAVAILABLE`.
- **E2 (Hậu demo `DEF-BE-04`):** Cần chặn nghiêm ngặt retry trên đơn đã `EXPIRED`.
18. **Business Rules (Quy tắc nghiệp vụ):** Mỗi lần thử thanh toán tạo 1 `payment_attempt` riêng biệt.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-03`.
20. **UI Route / Screen liên quan:** `OrderDetail.tsx` (`/orders/[orderNumber]`)
21. **API Endpoint liên quan:** `POST /api/v1/orders/{number}/payments` (`PaymentController.retry`)
22. **Database Tables liên quan:** `commerce_order`, `payment_attempt`, `inventory_reservation`, `inventory_balance`, `order_event`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.failedCancelledAndRetryHaveSeparateAttemptsAndReleaseThenReacquire`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `H04`.

---

### H05: Thanh toán qua cổng PSP thật (QR / Thẻ / Ví)

1. **Use Case ID:** `H05`
2. **Tên Use Case:** Thanh toán qua cổng PSP thật (QR / Thẻ / Ví)
3. **Nhóm chức năng / Package:** UC-08: Thanh toán
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Critical
6. **Tần suất sử dụng:** Rất cao
7. **Tham chiếu SRS:** `FR-PAY-01..06`, `NFR-SEC-15`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Cổng thanh toán thật (PSP)
10. **Mô tả ngắn gọn:** Chuyển hướng hoặc hiển thị QR/Hosted Checkout của đối tác PSP thật (VNPay/MoMo/PayOS/Stripe...), xử lý webhook chữ ký số từ PSP và điều hướng kết quả theo trạng thái server.
11. **Trigger (Sự kiện kích hoạt):** Khách chọn thanh toán QR/Thẻ/Ví tại Checkout.
12. **Preconditions (Tiền điều kiện):** Tích hợp hợp đồng PSP thật và secret webhook đã cấu hình.
13. **Postconditions — Thành công:** Webhook hợp lệ xác nhận `PAID` khi khớp đơn, số tiền và VND; không lưu PAN/CVV.
14. **Postconditions — Thất bại:** Webhook sai chữ ký/số tiền bị từ chối và ghi cảnh báo vận hành.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Backend tạo payment session với PSP | Trả URL redirect hoặc mã QR cho khách. |
| 2 | Khách thanh toán trên cổng PSP | PSP gửi webhook bất đồng bộ về backend. |
| 3 | Backend xác thực chữ ký PSP, đối chiếu số tiền/tiền tệ & cập nhật đơn | Redirect của khách đọc trạng thái thực từ server. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Webhook đến chậm hơn redirect):** Hiển thị trạng thái `PENDING` và tự động polling/refresh.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Lệch số tiền):** Giữ đơn ở trạng thái cảnh báo vận hành (`FR-PAY-12`).
18. **Business Rules (Quy tắc nghiệp vụ):** `NFR-SEC-15`: Tuyệt đối không lưu số thẻ (PAN)/CVV trên hệ thống Mộc Gia.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-01`, `NFR-REL-03`.
20. **UI Route / Screen liên quan:** Dự kiến: `/checkout`, `/payment/return`
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/webhooks/payments/{provider}`
22. **Database Tables liên quan:** `payment_attempt`, `payment_event` (+ mở rộng provider payload)
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `H05`.

---

### H06: Đối soát giao dịch thanh toán hàng ngày

1. **Use Case ID:** `H06`
2. **Tên Use Case:** Đối soát giao dịch thanh toán hàng ngày
3. **Nhóm chức năng / Package:** UC-08: Thanh toán
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Hàng ngày
7. **Tham chiếu SRS:** `FR-PAY-07`, `FR-PAY-12`, `DR-10`, `NFR-REL-08`
8. **Actor chính:** Quản trị viên / Tài chính
9. **Actor phụ:** Cổng thanh toán thật (PSP), Bộ lập lịch hệ thống
10. **Mô tả ngắn gọn:** Nhập/đồng bộ báo cáo đối soát (settlement report) từ PSP, tự động phát hiện bất nhất (đã thu tiền nhưng đơn chưa `CONFIRMED`, thiếu settlement, lệch hoàn tiền) và cảnh báo vận hành.
11. **Trigger (Sự kiện kích hoạt):** Job đối soát cuối ngày hoặc nhân viên tài chính tải file đối soát.
12. **Preconditions (Tiền điều kiện):** Có dữ liệu `payment_event` và file/API settlement từ PSP.
13. **Postconditions — Thành công:** Đánh dấu giao dịch đã đối soát và tạo hàng đợi xử lý sai lệch.
14. **Postconditions — Thất bại:** Sai lệch được gắn cờ cảnh báo SLA.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Hệ thống nhận dữ liệu settlement từ PSP | So khớp theo `provider_reference`, số tiền, trạng thái. |
| 2 | Phát hiện và liệt kê các giao dịch bất nhất | Đưa vào bảng cảnh báo vận hành. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Xuất báo cáo tổng hợp đối soát.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (File đối soát trùng hoặc sai định dạng):** Chặn import bằng checksum (`DR-05`).
18. **Business Rules (Quy tắc nghiệp vụ):** `NFR-REL-08`: Phát hiện bất nhất trong vòng 15 phút với luồng tự động.
19. **Non-Functional Requirements (Phi chức năng):** `DR-10`, `NFR-REL-08`.
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/reconciliation`
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/admin/payments/reconcile`
22. **Database Tables liên quan:** Dự kiến: `payment_settlement_batch`, `reconciliation_discrepancy`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `H06`.

---

## Nhóm I: Quản lý & Tra cứu Đơn hàng (UC-09)

### I01: Xem lịch sử đơn hàng của tài khoản (/orders)

1. **Use Case ID:** `I01`
2. **Tên Use Case:** Xem lịch sử đơn hàng của tài khoản (/orders)
3. **Nhóm chức năng / Package:** UC-09: Quản lý & Tra cứu Đơn hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-ORD-01`, `FE-07`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng đã đăng nhập xem danh sách các đơn hàng của chính mình (phân trang, sắp xếp mới nhất) tại `/orders`.
11. **Trigger (Sự kiện kích hoạt):** Khách mở `/orders` (hoặc bị redirect từ `/account/orders`).
12. **Preconditions (Tiền điều kiện):** Khách có JWT hợp lệ.
13. **Postconditions — Thành công:** Hiển thị danh sách đơn hàng tóm tắt của `customerId`.
14. **Postconditions — Thất bại:** Chưa đăng nhập trả `401 UNAUTHENTICATED`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách mở `/orders` | `OrderHistory.tsx` gọi `GET /api/v1/orders?page=0&size=10` với Bearer JWT. |
| 2 | `OrderController.history()` kiểm tra `customerId != null` | Gọi `OrderService.history()` truy vấn theo `customer_id`. |
| 3 | Hiển thị danh sách đơn | Mỗi dòng cho phép mở chi tiết `I03`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Chưa có đơn hàng nào):** Hiển thị trạng thái trống kèm CTA mua sắm.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (401 Unauthorized):** Hướng dẫn đăng nhập.
18. **Business Rules (Quy tắc nghiệp vụ):** Chỉ trả đơn hàng có `customer_id = currentUserId`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PERF-02`, `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/orders/page.tsx`, `OrderHistory.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/orders` (`OrderController.history`)
22. **Database Tables liên quan:** `commerce_order`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `I01`.

---

### I02: Tra cứu đơn hàng Guest (/orders/lookup)

1. **Use Case ID:** `I02`
2. **Tên Use Case:** Tra cứu đơn hàng Guest (/orders/lookup)
3. **Nhóm chức năng / Package:** UC-09: Quản lý & Tra cứu Đơn hàng
4. **Trạng thái triển khai:** `IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-ORD-01`, `DEC-039`, `FE-07`
8. **Actor chính:** Khách vãng lai
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách vãng lai nhập `orderNumber` và `guestAccessToken` (nhận được lúc đặt hàng) để tra cứu và theo dõi đơn hàng.
11. **Trigger (Sự kiện kích hoạt):** Khách truy cập `/orders/lookup` và gửi form tra cứu.
12. **Preconditions (Tiền điều kiện):** Khách có mã đơn `MG-...` và `guestAccessToken` hợp lệ.
13. **Postconditions — Thành công:** Điều hướng hoặc hiển thị chi tiết đơn hàng `I03`.
14. **Postconditions — Thất bại:** Sai mã đơn hoặc sai token trả `404 ORDER_NOT_FOUND` (không lộ đơn có tồn tại hay không).
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập `orderNumber` và `guestAccessToken` tại `/orders/lookup` | `GuestLookup.tsx` gửi `GET /api/v1/orders/{orderNumber}` kèm header `X-Guest-Order-Token`. |
| 2 | `OrderService.authorized()` băm SHA-256 token và đối chiếu `guest_token_hash` | Nếu khớp, chuyển sang hiển thị chi tiết `I03`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Vừa đặt hàng xong):** Trình duyệt tự lưu tạm token để mở ngay trang xác nhận `/orders/{orderNumber}`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Đoán mã đơn của người khác / sai token):** Luôn trả `404 ORDER_NOT_FOUND` chống IDOR.
18. **Business Rules (Quy tắc nghiệp vụ):** Không bao giờ truyền `guestAccessToken` lên URL query string (`BROWSER_QA_REPORT.md` đã kiểm chứng).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/orders/lookup/page.tsx`, `GuestLookup.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/orders/{orderNumber}` (`OrderController.get`)
22. **Database Tables liên quan:** `commerce_order`
23. **Ghi chú / Khoảng trống:** Kiểm thử: `CheckoutIntegrationTest.guestsAndAuthenticatedCustomersCannotReadOtherOrders`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `I02`.

---

### I03: Xem chi tiết 6 trạng thái và dòng thời gian đơn hàng

1. **Use Case ID:** `I03`
2. **Tên Use Case:** Xem chi tiết 6 trạng thái và dòng thời gian đơn hàng
3. **Nhóm chức năng / Package:** UC-09: Quản lý & Tra cứu Đơn hàng
4. **Trạng thái triển khai:** `PARTIALLY IMPLEMENTED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-ORD-01`, `FE-07`
8. **Actor chính:** Khách vãng lai, Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Hiển thị đầy đủ chi tiết 1 đơn hàng: snapshot địa chỉ giao, danh sách `order_item` (ảnh, tên, biến thể, đơn giá snapshot), tổng tiền, 6 trạng thái độc lập (`order`, `payment`, `fulfillment`, `installation`, `return`, `refund`) và timeline `order_event`.
11. **Trigger (Sự kiện kích hoạt):** Mở rộng (`<<extend>>`) từ `I01`/`I02` hoặc sau khi đặt hàng thành công.
12. **Preconditions (Tiền điều kiện):** Người xem là chủ sở hữu đơn (JWT `customer_id` hoặc `X-Guest-Order-Token`).
13. **Postconditions — Thành công:** Hiển thị chi tiết 6 chiều trạng thái và các nút hành động hợp lệ (như Thanh toán lại `H04` nếu đơn `SIMULATOR` chưa thanh toán).
14. **Postconditions — Thất bại:** Không đúng chủ sở hữu trả `404 ORDER_NOT_FOUND`.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Client mở `/orders/{orderNumber}` | `OrderDetail.tsx` gọi `GET /api/v1/orders/{orderNumber}`. |
| 2 | `OrderService.get()` kiểm tra quyền sở hữu và đọc `commerce_order`, `order_item`, `payment_attempt`, `order_event` | Tổng hợp thành `OrderDtos.Order`. |
| 3 | Render giao diện chi tiết | Hiển thị 6 badge trạng thái độc lập, danh sách sản phẩm và lịch sử sự kiện. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Đơn `PENDING_PAYMENT` / `FAILED` bằng `SIMULATOR`):** Hiển thị khung Simulator hoặc nút 'Thanh toán lại' (`H04`).
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Truy cập trái phép):** Trả `404`.
18. **Business Rules (Quy tắc nghiệp vụ):** 4 chiều `fulfillment`, `installation`, `return`, `refund` hiện cố định giá trị mặc định (`UNFULFILLED`, `NOT_REQUIRED`, `NONE`, `NONE`) vì các phân hệ tương ứng là `PLANNED`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`, `NFR-COM-03`.
20. **UI Route / Screen liên quan:** `frontend/src/app/(customer)/orders/[orderNumber]/page.tsx`, `OrderDetail.tsx`
21. **API Endpoint liên quan:** `GET /api/v1/orders/{orderNumber}`
22. **Database Tables liên quan:** `commerce_order`, `order_item`, `payment_attempt`, `order_event`
23. **Ghi chú / Khoảng trống:** Đã kiểm chứng E2E và Axe 0 lỗi trong `BROWSER_QA_REPORT.md`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `I03`.

---

### I04: Tự hủy đơn hàng trong cửa sổ cho phép

1. **Use Case ID:** `I04`
2. **Tên Use Case:** Tự hủy đơn hàng trong cửa sổ cho phép
3. **Nhóm chức năng / Package:** UC-09: Quản lý & Tra cứu Đơn hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Trung bình
7. **Tham chiếu SRS:** `FR-ORD-05`, `BR-CAN-01`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng tự yêu cầu hủy đơn/item khi đơn chưa vượt mốc khóa vận hành; nếu vượt mốc thì chuyển thành yêu cầu hỗ trợ cho CSKH.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Hủy đơn hàng' tại chi tiết đơn.
12. **Preconditions (Tiền điều kiện):** Đơn đang ở trạng thái trước mốc cắt hủy tự động.
13. **Postconditions — Thành công:** Hủy đơn, giải phóng giữ tồn/hoàn kho và kích hoạt hoàn tiền nếu đã thu tiền.
14. **Postconditions — Thất bại:** Đơn đã giao cho vận chuyển chuyển sang luồng CSKH.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn lý do và xác nhận hủy đơn | Hệ thống kiểm tra trạng thái đơn và chính sách cutoff. |
| 2 | Cập nhật trạng thái hủy & ghi `order_event` | Khởi tạo hoàn tiền nếu đã `PAID`. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Quá mốc tự hủy):** Mở form gửi yêu cầu cho CSKH.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Hàng đặt làm đã vào sản xuất):** Áp dụng chính sách riêng của SKU.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-CAN-01`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-REL-06`.
20. **UI Route / Screen liên quan:** Dự kiến: `/orders/[orderNumber]`
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/orders/{orderNumber}/cancel`
22. **Database Tables liên quan:** Dự kiến: `commerce_order`, `order_event`, `refund_request`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `I04`.

---

### I05: Tải hóa đơn / biên nhận đơn hàng

1. **Use Case ID:** `I05`
2. **Tên Use Case:** Tải hóa đơn / biên nhận đơn hàng
3. **Nhóm chức năng / Package:** UC-09: Quản lý & Tra cứu Đơn hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** Low
6. **Tần suất sử dụng:** Thấp
7. **Tham chiếu SRS:** `FR-ORD-09`, `NFR-COM-03`
8. **Actor chính:** Khách hàng đã đăng nhập, Nhân viên CSKH
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Cho phép khách hàng và nhân viên tải hoặc in biên nhận/hóa đơn điện tử khổ A4 của đơn hàng khi đã sẵn sàng.
11. **Trigger (Sự kiện kích hoạt):** Nhấn 'Tải hóa đơn / In đơn hàng'.
12. **Preconditions (Tiền điều kiện):** Đơn hàng hợp lệ và có dữ liệu thanh toán/hóa đơn.
13. **Postconditions — Thành công:** Xuất tài liệu PDF/print view chuẩn khổ A4.
14. **Postconditions — Thất bại:** Chưa có hóa đơn hiển thị trạng thái chờ phát hành.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Người dùng nhấn tải biên nhận/hóa đơn | Hệ thống kiểm tra quyền truy cập đơn. |
| 2 | Sinh tài liệu A4 từ snapshot đơn hàng | Trả file PDF hoặc bản in. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Không có):** Hỗ trợ cả hóa đơn VAT nếu có MST.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Đơn đã hủy chưa thanh toán):** Không phát hành hóa đơn.
18. **Business Rules (Quy tắc nghiệp vụ):** `NFR-COM-03`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-06`.
20. **UI Route / Screen liên quan:** Dự kiến: `/orders/[orderNumber]`
21. **API Endpoint liên quan:** Dự kiến: `GET /api/v1/orders/{orderNumber}/invoice`
22. **Database Tables liên quan:** `commerce_order`, `order_item`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `I05`.

---

### I06: Tìm kiếm, ghi chú, giữ/nhả đơn & xử lý ngoại lệ (CSKH)

1. **Use Case ID:** `I06`
2. **Tên Use Case:** Tìm kiếm, ghi chú, giữ/nhả đơn & xử lý ngoại lệ (CSKH)
3. **Nhóm chức năng / Package:** UC-09: Quản lý & Tra cứu Đơn hàng
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Cao
7. **Tham chiếu SRS:** `FR-ORD-02`, `FR-ORD-04`, `FR-ORD-06..08`, `FR-ORD-12`
8. **Actor chính:** Nhân viên CSKH
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Nhân viên CSKH tìm đơn theo nhiều tiêu chí (mã đơn, SĐT đã che PII, mã thanh toán), thêm ghi chú nội bộ/hiển thị khách tách biệt, đặt/nhả hold có reason code và xử lý đơn vượt SLA.
11. **Trigger (Sự kiện kích hoạt):** CSKH thao tác trên Admin Portal.
12. **Preconditions (Tiền điều kiện):** Tài khoản có role `STAFF`/`CSKH` đã xác thực MFA.
13. **Postconditions — Thành công:** Mọi thay đổi trạng thái ghi nhận actor, reason, source bất biến.
14. **Postconditions — Thất bại:** Chuyển trạng thái sai state-machine bị từ chối.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | CSKH tìm kiếm đơn hàng trên cổng quản trị | Hệ thống che bớt thông tin nhạy cảm theo vai trò. |
| 2 | CSKH thêm ghi chú hoặc đặt hold với reason code | Lưu `order_event` và audit log. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Tạo đơn hỗ trợ thay khách `FR-CHK-11`):** Ghi nhận `assisted_by`.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Chuyển trạng thái không hợp lệ):** Từ chối theo state machine (`FR-ORD-04`).
18. **Business Rules (Quy tắc nghiệp vụ):** Tách biệt tuyệt đối ghi chú nội bộ và ghi chú khách hàng nhìn thấy (`FR-ORD-06`).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-PRV-04`, `NFR-SEC-12`.
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/orders`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/orders/**`
22. **Database Tables liên quan:** `commerce_order`, `order_event` (+ bảng `order_note` dự kiến)
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `I06`.

---

## Nhóm J: Các chức năng dự kiến theo SRS (UC-10, UC-11, UC-12)

### J01: Quản lý người dùng nội bộ, RBAC và MFA

1. **Use Case ID:** `J01`
2. **Tên Use Case:** Quản lý người dùng nội bộ, RBAC và MFA
3. **Nhóm chức năng / Package:** UC-10: Quản trị Hệ thống Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-IDN-07`, `FR-IDN-11`, `AD-10`
8. **Actor chính:** Quản trị viên
9. **Actor phụ:** Ứng dụng TOTP/SSO (Dự kiến)
10. **Mô tả ngắn gọn:** Tạo/khóa tài khoản nội bộ, gán vai trò (`ADMIN`, `STAFF`) theo scope và bắt buộc MFA.
11. **Trigger (Sự kiện kích hoạt):** Quản trị viên mở trang quản lý phân quyền.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền `ADMIN` kèm MFA.
13. **Postconditions — Thành công:** Cập nhật `user_role` và ghi audit log before/after.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Quản trị viên chọn tài khoản nội bộ và thay đổi vai trò/scope | Hệ thống kiểm tra quyền `ADMIN` và chính sách tách nhiệm vụ. |
| 2 | Xác nhận lưu thay đổi | Ghi nhận thay đổi vào `user_role` và `audit_log` bất biến. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-SEC-01`, `FR-IDN-07`, `FR-IDN-11`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/users`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/users/**`
22. **Database Tables liên quan:** `app_user`, `role`, `user_role` (+ `audit_log` dự kiến)
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J01`.

---

### J02: Quản lý Catalog, SKU, Media và lịch phát hành

1. **Use Case ID:** `J02`
2. **Tên Use Case:** Quản lý Catalog, SKU, Media và lịch phát hành
3. **Nhóm chức năng / Package:** UC-10: Quản trị Hệ thống Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-CAT-01..12`, `AD-02`
8. **Actor chính:** Nhân viên vận hành
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Tạo/sửa/sao chép/archive sản phẩm, cấu hình SKU, upload media quét malware, lên lịch publish và import/export có dry-run.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên vận hành thao tác trên trang quản lý Catalog.
12. **Preconditions (Tiền điều kiện):** Đăng nhập với quyền quản lý Catalog.
13. **Postconditions — Thành công:** Sản phẩm và SKU hợp lệ được lưu hoặc lên lịch xuất bản.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên nhập thông tin sản phẩm, biến thể SKU và media | Hệ thống kiểm tra mã SKU duy nhất, tổ hợp thuộc tính không trùng và an toàn file upload. |
| 2 | Lưu nháp, xem trước hoặc lên lịch publish | Cập nhật trạng thái hoặc lịch phát hành, ghi audit log. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-CAT-01..04`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/catalog`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/products/**`
22. **Database Tables liên quan:** `product`, `sku`, `sku_option_value`, `product_media`, `category`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J02`.

---

### J03: Quản lý giá hiệu lực theo kênh và thời gian

1. **Use Case ID:** `J03`
2. **Tên Use Case:** Quản lý giá hiệu lực theo kênh và thời gian
3. **Nhóm chức năng / Package:** UC-10: Quản trị Hệ thống Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-CAT-04`, `BR-PRC-01`, `AD-02`
8. **Actor chính:** Nhân viên vận hành
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Thiết lập bảng giá `sku_price` theo kênh (`storefront`) và khoảng thời gian `[effective_from, effective_to)` không chồng lấn.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên cập nhật bảng giá SKU.
12. **Preconditions (Tiền điều kiện):** SKU tồn tại trong hệ thống.
13. **Postconditions — Thành công:** Lưu bản ghi giá mới và bảo toàn lịch sử giá cũ.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên chọn SKU và nhập giá mới cùng thời gian hiệu lực | Hệ thống kiểm tra ràng buộc không chồng lấn thời gian trên cùng kênh. |
| 2 | Xác nhận lưu bảng giá | Chèn bản ghi `sku_price` mới và ghi audit log before/after. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-PRC-01`: Lịch sử giá bất biến, không chồng lấn khoảng hiệu lực.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/pricing`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/prices`
22. **Database Tables liên quan:** `sku_price`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J03`.

---

### J04: Quản lý trang CMS, Banner và SEO/Redirect

1. **Use Case ID:** `J04`
2. **Tên Use Case:** Quản lý trang CMS, Banner và SEO/Redirect
3. **Nhóm chức năng / Package:** UC-10: Quản trị Hệ thống Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-OPS-03`, `FR-OPS-04`, `AD-09`
8. **Actor chính:** Nhân viên vận hành
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Soạn thảo trang nội dung, banner, menu có draft/preview/publish/rollback, cấu hình canonical SEO và redirect 301 khi đổi slug.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên mở trình quản lý CMS.
12. **Preconditions (Tiền điều kiện):** Có quyền quản lý CMS.
13. **Postconditions — Thành công:** Nội dung hoặc redirect được xuất bản đúng phiên bản.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên tạo/sửa nội dung trang hoặc banner | Hệ thống sanitize HTML và lưu bản nháp kèm số phiên bản. |
| 2 | Xem trước và nhấn Xuất bản | Cập nhật bản công khai, sitemap và redirect 301 nếu đổi slug. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-OPS-03`, `FR-OPS-04`, `NFR-SEO-03`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/cms`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/cms/**`
22. **Database Tables liên quan:** Dự kiến: `cms_page`, `cms_redirect`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J04`.

---

### J05: Cấu hình tham số nghiệp vụ và Feature Flag

1. **Use Case ID:** `J05`
2. **Tên Use Case:** Cấu hình tham số nghiệp vụ và Feature Flag
3. **Nhóm chức năng / Package:** UC-10: Quản trị Hệ thống Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-OPS-11`, `FR-OPS-12`, `AD-10`
8. **Actor chính:** Quản trị viên
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Quản lý cấu hình nghiệp vụ (TTL giữ tồn, ngưỡng maker-checker, phí giao chuẩn) theo phiên bản và bật/tắt Feature Flag theo môi trường.
11. **Trigger (Sự kiện kích hoạt):** Quản trị viên thay đổi cấu hình hệ thống.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền `ADMIN` + MFA.
13. **Postconditions — Thành công:** Áp dụng cấu hình mới từ `effective_time` và lưu lịch sử thay đổi.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Quản trị viên chọn tham số cấu hình hoặc Feature Flag | Hiển thị giá trị hiện hành và tác động dự kiến. |
| 2 | Lưu phiên bản cấu hình mới | Ghi audit log before/after và áp dụng theo thời điểm hiệu lực. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-OPS-11`, `FR-OPS-12`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/settings`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/configs/**`
22. **Database Tables liên quan:** Dự kiến: `business_config`, `feature_flag`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J05`.

---

### J06: Xem Dashboard báo cáo và nhật ký Audit bất biến

1. **Use Case ID:** `J06`
2. **Tên Use Case:** Xem Dashboard báo cáo và nhật ký Audit bất biến
3. **Nhóm chức năng / Package:** UC-10: Quản trị Hệ thống Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-OPS-08..10`, `FR-OPS-13..14`, `AD-01`
8. **Actor chính:** Quản trị viên
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Theo dõi dashboard doanh thu, tồn kho, SLA, hàng đợi cảnh báo bất nhất và tra cứu audit log có `correlation_id`.
11. **Trigger (Sự kiện kích hoạt):** Quản trị viên mở trang tổng quan Admin.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền `ADMIN`.
13. **Postconditions — Thành công:** Hiển thị số liệu thống nhất định nghĩa và cho phép export báo cáo chạy nền (che PII).
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Quản trị viên mở Dashboard hoặc Nhật ký Audit | Hệ thống truy vấn projection dữ liệu và hàng đợi cảnh báo vận hành. |
| 2 | Lọc hoặc yêu cầu xuất báo cáo chạy nền | Sinh tác vụ export bất đồng bộ có link tải giới hạn thời gian. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `OBJ-06`, `BR-SEC-01`, `FR-OPS-09`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin`, `/admin/audit`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/reports/**`
22. **Database Tables liên quan:** `security_audit_event` (+ `audit_log` dự kiến)
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J06`.

---

### J07: Quản lý tồn kho đa kho và sổ cái bất biến (Ledger)

1. **Use Case ID:** `J07`
2. **Tên Use Case:** Quản lý tồn kho đa kho và sổ cái bất biến (Ledger)
3. **Nhóm chức năng / Package:** UC-11: Kho vận & Giao lắp Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-FUL-01`, `FR-FUL-11`, `AD-03`
8. **Actor chính:** Nhân viên kho
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Theo dõi tồn `on_hand`, `reserved`, `blocked`, `ATP` theo từng kho khớp với sổ cái `inventory_ledger` và nhận cảnh báo tồn thấp.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên kho mở màn hình tồn kho.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền Kho.
13. **Postconditions — Thành công:** Hiển thị tồn kho chính xác từng kho và cảnh báo tồn thấp/reservation quá lâu.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên kho chọn kho hoặc SKU cần kiểm tra | Hệ thống hiển thị cân đối tồn và lịch sử biến động từ sổ cái. |
| 2 | Kiểm tra cảnh báo tồn thấp hoặc reservation treo | Đưa ra hành động nhập kho hoặc xử lý reservation. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-INV-01`: `ATP = on_hand - reserved - blocked >= 0`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/inventory`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/inventory/**`
22. **Database Tables liên quan:** `warehouse`, `inventory_balance`, `inventory_reservation` (+ `inventory_ledger` dự kiến)
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J07`.

---

### J08: Nhập, điều chỉnh, chuyển kho và kiểm kê (Maker-Checker)

1. **Use Case ID:** `J08`
2. **Tên Use Case:** Nhập, điều chỉnh, chuyển kho và kiểm kê (Maker-Checker)
3. **Nhóm chức năng / Package:** UC-11: Kho vận & Giao lắp Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-FUL-02`, `BR-INV-04`, `AD-03`
8. **Actor chính:** Nhân viên kho
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Thực hiện giao dịch nhập kho, xuất điều chỉnh, chuyển kho và kiểm kê có mã lý do; vượt ngưỡng phải qua bước duyệt Maker-Checker.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên kho tạo phiếu điều chỉnh/chuyển kho.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền Kho.
13. **Postconditions — Thành công:** Ghi sổ cái `inventory_ledger` (`before`, `delta`, `after`, `reason`, `creator`, `approver`).
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên kho nhập SKU, số lượng biến động và reason code | Hệ thống kiểm tra ngưỡng biến động và trạng thái ATP không âm. |
| 2 | Gửi phiếu (và duyệt cấp 2 nếu vượt ngưỡng) | Cập nhật `inventory_balance` và ghi `inventory_ledger` bất biến. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-INV-04`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/inventory/adjustments`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/inventory/transactions`
22. **Database Tables liên quan:** `inventory_balance` (+ `inventory_ledger` dự kiến)
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J08`.

---

### J09: Phân bổ đơn hàng, lấy hàng (Pick/Scan) và đóng gói

1. **Use Case ID:** `J09`
2. **Tên Use Case:** Phân bổ đơn hàng, lấy hàng (Pick/Scan) và đóng gói
3. **Nhóm chức năng / Package:** UC-11: Kho vận & Giao lắp Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-FUL-03..05`, `AD-05`
8. **Actor chính:** Nhân viên kho
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** OMS phân bổ đơn hàng về kho phù hợp; nhân viên kho xem Pick List, quét mã xác nhận đúng SKU (chặn scan sai) và đóng gói.
11. **Trigger (Sự kiện kích hoạt):** Đơn hàng `CONFIRMED` sẵn sàng lấy hàng.
12. **Preconditions (Tiền điều kiện):** Đơn đã được phân bổ về kho.
13. **Postconditions — Thành công:** Hoàn tất lấy hàng, đóng gói và chuyển trạng thái fulfillment.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | OMS phân bổ dòng hàng theo kho, vùng và ATP | Tạo Pick List cho nhân viên kho. |
| 2 | Nhân viên kho quét mã SKU thực tế | Hệ thống chặn nếu quét sai SKU và ghi nhận hoàn tất đóng gói. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-FUL-03`, `FR-FUL-05`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/fulfillment/picking`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/fulfillment/pick`
22. **Database Tables liên quan:** Dự kiến: `fulfillment_order`, `pick_task`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J09`.

---

### J10: Tạo vận đơn và đồng bộ trạng thái vận chuyển

1. **Use Case ID:** `J10`
2. **Tên Use Case:** Tạo vận đơn và đồng bộ trạng thái vận chuyển
3. **Nhóm chức năng / Package:** UC-11: Kho vận & Giao lắp Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-FUL-06`, `FR-FUL-07`, `AD-05`
8. **Actor chính:** Nhân viên kho
9. **Actor phụ:** Đơn vị vận chuyển (Dự kiến)
10. **Mô tả ngắn gọn:** Tạo vận đơn (shipment) và nhãn giao hàng qua API 3PL hoặc nhập tay có kiểm soát; đồng bộ webhook trạng thái vận chuyển idempotent.
11. **Trigger (Sự kiện kích hoạt):** Đơn hàng đã đóng gói xong.
12. **Preconditions (Tiền điều kiện):** Có thông tin kiện hàng và địa chỉ giao.
13. **Postconditions — Thành công:** Lưu mã vận đơn (`tracking_number`) và đồng bộ `fulfillment_status`.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên kho chọn tạo vận đơn qua 3PL | Hệ thống gọi API đối tác lấy mã vận đơn và nhãn in. |
| 2 | Nhận webhook cập nhật từ 3PL | Ánh xạ trạng thái về taxonomy nội bộ, chống lặp/sai thứ tự. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-FUL-06`, `FR-FUL-07`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/shipments`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/shipments`, `/api/v1/webhooks/carriers/{provider}`
22. **Database Tables liên quan:** Dự kiến: `shipment`, `shipment_event`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J10`.

---

### J11: Lập lịch đội giao nhận, lắp đặt và nghiệm thu

1. **Use Case ID:** `J11`
2. **Tên Use Case:** Lập lịch đội giao nhận, lắp đặt và nghiệm thu
3. **Nhóm chức năng / Package:** UC-11: Kho vận & Giao lắp Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-FUL-08`, `FR-FUL-09`, `AD-05`
8. **Actor chính:** Nhân viên kho
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Điều phối lịch giao/lắp đặt nội thất theo khu vực, đội kỹ thuật và năng lực phục vụ; ghi nhận bằng chứng giao lắp thành công/thất bại.
11. **Trigger (Sự kiện kích hoạt):** Đơn hàng có yêu cầu giao lắp nội thất.
12. **Preconditions (Tiền điều kiện):** Đã có kiện hàng sẵn sàng giao.
13. **Postconditions — Thành công:** Cập nhật `installation_status` và lưu ảnh/biên bản nghiệm thu.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Điều phối viên gán đơn cho đội giao lắp và khung giờ | Kiểm tra capacity đội kỹ thuật theo khu vực. |
| 2 | Đội giao lắp cập nhật kết quả tại hiện trường | Lưu bằng chứng giao thành công hoặc lý do thất bại. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `FR-FUL-08`, `FR-FUL-09`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/installations`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/installations`
22. **Database Tables liên quan:** Dự kiến: `installation_schedule`, `delivery_proof`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J11`.

---

### J12: Gửi yêu cầu đổi trả, sửa chữa và bảo hành

1. **Use Case ID:** `J12`
2. **Tên Use Case:** Gửi yêu cầu đổi trả, sửa chữa và bảo hành
3. **Nhóm chức năng / Package:** UC-12: Hậu mãi & Khuyến mãi Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-AFT-01..03`, `FR-AFT-10`, `FE-08`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng chọn sản phẩm đã giao để tạo yêu cầu đổi trả, sửa chữa hoặc bảo hành kèm lý do, số lượng và ảnh/video bằng chứng.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Yêu cầu đổi trả / Bảo hành' trên đơn đã giao.
12. **Preconditions (Tiền điều kiện):** Đơn có sản phẩm đã giao thành công.
13. **Postconditions — Thành công:** Tạo case hậu mãi kèm SLA dự kiến và kiểm tra điều kiện tự động.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách chọn item, lý do, số lượng và tải ảnh bằng chứng | Hệ thống kiểm tra cửa sổ đổi trả và tổng số lượng đổi trả cộng dồn. |
| 2 | Gửi yêu cầu | Tạo case ở trạng thái chờ thẩm định hoặc chuyển manual review. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-RET-01`, `BR-RET-02` (chống cộng dồn vượt số đã giao).
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/orders/[orderNumber]/after-sales`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/after-sales/cases`
22. **Database Tables liên quan:** Dự kiến: `after_sales_case`, `after_sales_item`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J12`.

---

### J13: Thẩm định đổi trả và hoàn tiền (Maker-Checker)

1. **Use Case ID:** `J13`
2. **Tên Use Case:** Thẩm định đổi trả và hoàn tiền (Maker-Checker)
3. **Nhóm chức năng / Package:** UC-12: Hậu mãi & Khuyến mãi Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-AFT-04..08`, `FR-PAY-08..09`, `BR-REF-01..02`, `AD-08`
8. **Actor chính:** Nhân viên CSKH, Quản trị viên
9. **Actor phụ:** Cổng thanh toán thật (Dự kiến)
10. **Mô tả ngắn gọn:** CSKH duyệt/từ chối case, điều phối thu hồi & kiểm tra hàng trả tại kho, sau đó tạo lệnh hoàn tiền (vượt ngưỡng cần Quản trị viên duyệt Maker-Checker).
11. **Trigger (Sự kiện kích hoạt):** Có yêu cầu đổi trả hoặc hoàn tiền chờ xử lý.
12. **Preconditions (Tiền điều kiện):** CSKH/Admin đăng nhập cổng quản trị.
13. **Postconditions — Thành công:** Cập nhật `return_status` và `refund_status`, tổng hoàn tiền <= tổng tiền đã thu.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | CSKH thẩm định bằng chứng, lên lịch thu hồi và ghi nhận kiểm định kho | Hệ thống kiểm tra số dư có thể hoàn (`captured - refunded`). |
| 2 | Tạo lệnh hoàn tiền (duyệt cấp 2 nếu vượt ngưỡng) | Gửi yêu cầu hoàn tiền sang PSP và theo dõi tới khi thành công. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-REF-01`, `BR-REF-02`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/after-sales`, `/admin/refunds`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/refunds/**`
22. **Database Tables liên quan:** Dự kiến: `refund_request`, `return_inspection`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J13`.

---

### J14: Viết đánh giá sản phẩm đã mua

1. **Use Case ID:** `J14`
2. **Tên Use Case:** Viết đánh giá sản phẩm đã mua
3. **Nhóm chức năng / Package:** UC-12: Hậu mãi & Khuyến mãi Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-REV-01..03`
8. **Actor chính:** Khách hàng đã đăng nhập
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Khách hàng đã nhận hàng gửi đánh giá sao (1-5), tiêu đề, nội dung và hình ảnh; hệ thống gắn nhãn 'Đã mua hàng xác thực'.
11. **Trigger (Sự kiện kích hoạt):** Khách nhấn 'Viết đánh giá' từ đơn đã giao hoặc PDP.
12. **Preconditions (Tiền điều kiện):** Khách đã đăng nhập và có `order_item` đã giao.
13. **Postconditions — Thành công:** Lưu đánh giá ở trạng thái chờ kiểm duyệt.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách nhập điểm sao, nhận xét và tải ảnh | Hệ thống kiểm tra liên kết đơn hàng đã giao hợp lệ. |
| 2 | Gửi đánh giá | Lưu đánh giá gắn nhãn xác thực và đưa vào hàng đợi duyệt. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-REV-01`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/products/[slug]`
21. **API Endpoint liên quan:** Dự kiến: `POST /api/v1/products/{slug}/reviews`
22. **Database Tables liên quan:** Dự kiến: `product_review`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J14`.

---

### J15: Kiểm duyệt đánh giá và phản hồi thương hiệu

1. **Use Case ID:** `J15`
2. **Tên Use Case:** Kiểm duyệt đánh giá và phản hồi thương hiệu
3. **Nhóm chức năng / Package:** UC-12: Hậu mãi & Khuyến mãi Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-REV-04..07`, `BR-REV-02`, `AD-07`
8. **Actor chính:** Nhân viên vận hành
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Moderator duyệt hoặc ẩn đánh giá vi phạm bằng reason code (tuyệt đối không sửa nội dung khách viết), cập nhật rating tổng hợp và phản hồi thương hiệu.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên mở hàng đợi kiểm duyệt đánh giá.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền Moderator/Ops.
13. **Postconditions — Thành công:** Đánh giá hợp lệ hiển thị công khai và cập nhật điểm trung bình sản phẩm.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Moderator xem nội dung đánh giá và lý do báo cáo (nếu có) | Hệ thống khóa khả năng chỉnh sửa nội dung gốc của khách. |
| 2 | Chọn Duyệt / Ẩn (kèm reason code) hoặc gửi phản hồi thương hiệu | Cập nhật `product_rating_summary` và ghi audit log. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-REV-02`: Không sửa văn bản đánh giá của người dùng.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/reviews`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/reviews/**`
22. **Database Tables liên quan:** Dự kiến: `product_review`, `product_rating_summary`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J15`.

---

### J16: Tạo chương trình khuyến mãi và phát hành Voucher

1. **Use Case ID:** `J16`
2. **Tên Use Case:** Tạo chương trình khuyến mãi và phát hành Voucher
3. **Nhóm chức năng / Package:** UC-12: Hậu mãi & Khuyến mãi Dự kiến
4. **Trạng thái triển khai:** `PLANNED`
5. **Độ ưu tiên:** High
6. **Tần suất sử dụng:** Theo nhu cầu vận hành
7. **Tham chiếu SRS:** `FR-OPS-01..02`, `BR-PRM-01..02`, `AD-06`
8. **Actor chính:** Nhân viên vận hành
9. **Actor phụ:** Không có
10. **Mô tả ngắn gọn:** Tạo chương trình khuyến mãi theo danh mục/SKU/ngưỡng đơn, phát hành mã voucher chung hoặc duy nhất và kiểm soát lượt sử dụng nguyên tử.
11. **Trigger (Sự kiện kích hoạt):** Nhân viên vận hành tạo chiến dịch mới.
12. **Preconditions (Tiền điều kiện):** Đăng nhập quyền Marketing/Ops.
13. **Postconditions — Thành công:** Khuyến mãi/Voucher sẵn sàng áp dụng đúng thời gian hiệu lực và quota.
14. **Postconditions — Thất bại:** Thao tác bị từ chối nếu thiếu quyền RBAC/MFA hoặc vi phạm ràng buộc nghiệp vụ.
15. **Main Flow (Luồng chính):**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên thiết lập điều kiện, mức giảm, quota và thời gian hiệu lực | Hệ thống kiểm tra quy tắc ưu tiên và chồng chéo khuyến mãi. |
| 2 | Kích hoạt chiến dịch / sinh lô mã voucher | Lưu DB và ghi audit log. |

16. **Alternative Flows (Luồng thay thế):**
- **A1 (Kiểm tra trước / Dry-run hoặc Maker-Checker khi vượt ngưỡng):** Yêu cầu phê duyệt cấp 2 trước khi ghi chính thức.
17. **Exception Flows (Luồng ngoại lệ):**
- **E1 (Thiếu quyền RBAC hoặc chưa xác thực MFA):** Từ chối `403 FORBIDDEN` và ghi nhật ký bảo mật.
18. **Business Rules (Quy tắc nghiệp vụ):** `BR-PRM-01`, `BR-PRM-02`.
19. **Non-Functional Requirements (Phi chức năng):** `NFR-SEC-05`, `NFR-SEC-06`, `NFR-SEC-12` (Audit log bất biến).
20. **UI Route / Screen liên quan:** Dự kiến: `/admin/promotions`
21. **API Endpoint liên quan:** Dự kiến: `/api/v1/admin/promotions/**`
22. **Database Tables liên quan:** Dự kiến: `promotion`, `voucher`, `voucher_redemption`
23. **Ghi chú / Khoảng trống:** Chưa triển khai trong baseline `eea45fa`; thuộc phạm vi SRS v1.0.
24. **Kiểm chứng & Truy vết:** Xem `REQUIREMENT_TRACEABILITY.md` cho `J16`.

---
