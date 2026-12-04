# Báo Cáo Triển Khai Admin Frontend (`MG-017B`)

**Nhánh:** `feature/mg-017b-admin-frontend` (tách biệt hoàn toàn khỏi worktree `stabilization/mg-016a` của Codex)  
**Trạng thái tích hợp:** Frontend Design System, Auth UI, MFA UI, RBAC Navigation, Dashboard Foundation và Typed API Client đã hoàn thiện và build sạch; **đang chờ Codex triển khai `/api/v1/admin/**` ở backend** để tích hợp runtime end-to-end.

---

## 1. Kiến trúc & Tách biệt Storefront

- **CSS Isolation:** Toàn bộ style Admin đặt tại `frontend/src/app/admin/admin.css` dưới namespace `.mg-admin-root`, hoàn toàn không ảnh hưởng CSS của Storefront (`globals.css`, `commerce.css`).
- **Admin Layout:** `frontend/src/app/admin/layout.tsx` bọc `.mg-admin-root` + `ToastProvider`, gắn `robots: { index: false, follow: false }`.

---

## 2. Danh sách Routes đã triển khai

| Route | Tệp nguồn | Mô tả |
| --- | --- | --- |
| `/admin/login` | `frontend/src/app/admin/login/page.tsx` | Đăng nhập nội bộ, validation tiếng Việt, hiện/ẩn mật khẩu, điều hướng MFA setup/verify, chặn `403`. |
| `/admin/mfa/setup` | `frontend/src/app/admin/mfa/setup/page.tsx` | Khởi tạo TOTP (`otpauthUri`), hướng dẫn Authenticator, nhập mã 6 số, hiển thị recovery codes 1 lần. |
| `/admin/mfa/verify` | `frontend/src/app/admin/mfa/verify/page.tsx` | Thử thách mã TOTP 6 số, xử lý hết hạn/rate-limit, liên kết recovery code. |
| `/admin/mfa/recovery` | `frontend/src/app/admin/mfa/recovery/page.tsx` | Xác thực bằng mã khôi phục dùng một lần. |
| `/admin` | `frontend/src/app/admin/page.tsx` | Dashboard Foundation: tách bạch **Doanh số đặt hàng**, **Tiền thực thu** và **Dữ liệu mô phỏng**; hiển thị `Chưa triển khai` khi thiếu API MG-019 (không dùng số giả). |
| `/admin/forbidden` | `frontend/src/app/admin/forbidden/page.tsx` | Trang báo lỗi `403` tiếng Việt khi thiếu quyền hoặc tài khoản `CUSTOMER` truy cập. |
| `/admin/modules/[slug]` | `frontend/src/app/admin/modules/[slug]/page.tsx` | Trang chờ có kiểm tra RBAC cho các phân hệ `MG-018..MG-023` (tránh lỗi 404 khi bấm menu). |

---

## 3. Admin Design System (`frontend/src/components/admin/`)

Đã xây dựng đầy đủ 17+ component tái sử dụng cho `MG-018..MG-023`:
`AdminShell`, `AdminSidebar`, `AdminHeader`, `MobileDrawer`, `Breadcrumb`, `PageHeader`, `StatusBadge`, `DataTable`, `Pagination`, `FilterBar`, `SearchInput`, `ConfirmDialog`, `FormField`, `LoadingState`, `EmptyState`, `ErrorState`, `ToastProvider`, `PermissionGuard`.

---

## 4. Typed API Client & Bảo mật (`frontend/src/lib/admin-api.ts`)

- Giao tiếp `/api/v1/admin/**` với `credentials: "include"` và CSRF header `X-XSRF-TOKEN` cho mutating requests.
- **Không lưu TOTP secret, recovery code, access token hay PII vào `localStorage`.**
- Xử lý đầy đủ mã lỗi `400`, `401`, `403`, `409`, `422`, `429` bằng thông báo tiếng Việt.
- `PermissionGuard` chỉ phục vụ ẩn/hiện UX, không thay thế phân quyền backend.
