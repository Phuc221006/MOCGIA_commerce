# Báo Cáo Triển Khai Admin Frontend (`MG-017B` / `MG-017C`)

**Nhánh Frontend:** `feature/mg-017b-admin-frontend`  
**Nhánh Backend đối chiếu:** `feature/mg-017b-admin-foundation` (`f130421784aca56ab5b15edd51448aa6a855bd8d`, PR #10)  
**Trạng thái:** Đã đồng bộ hoàn toàn với `ADMIN_FOUNDATION_API_CONTRACT.md` và xác minh tích hợp runtime trên QA database `mocgia_qa_017c` (Flyway `V1–V7` + `30` sản phẩm).

---

## 1. Đồng bộ Contract (`MG-017C`)

| Thành phần | Thay đổi đồng bộ với `f1304217` |
| --- | --- |
| **Login & Pre-Auth** | `POST /api/v1/admin/auth/login` xử lý `MFA_ENROLLMENT_REQUIRED` / `MFA_REQUIRED` và lưu `preAuthToken` chỉ trong bộ nhớ RAM (không lưu `localStorage`). |
| **MFA Enrollment** | `POST /api/v1/admin/auth/mfa/enroll` truyền `Authorization: Bearer <preAuthToken>`, hiển thị `otpauthUri`, `secret` một lần và `8` `recoveryCodes` một lần tại `/admin/mfa/setup`. |
| **MFA Verification & Recovery** | `POST /api/v1/admin/auth/mfa/verify` truyền `Authorization: Bearer <preAuthToken>` với `{ code }` hoặc `{ recoveryCode }`; nhận `accessToken` + HttpOnly `MG_ADMIN_REFRESH`. |
| **Session, Refresh & Permissions** | Tự động khôi phục phiên khi reload trang qua `POST /api/v1/admin/auth/refresh`, sau đó gọi `GET /api/v1/admin/auth/session` và `GET /api/v1/admin/auth/permissions`. |
| **CSRF & Cookies** | Tự động lấy `XSRF-TOKEN` qua `GET /api/v1/auth/csrf` và gửi `X-XSRF-TOKEN` + `credentials: "include"` cho mọi request `POST`. |
| **Audit Events (`/admin/audit`)** | Tích hợp `GET /api/v1/admin/audit-events?limit=50` chỉ dành cho `ADMIN`. |
| **Dashboard (`/admin`)** | Không gọi endpoint chưa tồn tại; hiển thị quyền thực tế từ `/auth/permissions` và nhãn `Chưa triển khai` cho chỉ số `MG-019`. |

---

## 2. Danh sách Routes & Components

- Routes: `/admin/login`, `/admin/mfa/setup`, `/admin/mfa/verify`, `/admin/mfa/recovery`, `/admin`, `/admin/audit`, `/admin/forbidden`, `/admin/modules/[slug]`.
- Components (`frontend/src/components/admin/`): `AdminShell`, `AdminSidebar` (lọc theo `permissions` & `roles` thực tế từ backend), `AdminHeader`, `MobileDrawer`, `Breadcrumb`, `PageHeader`, `StatusBadge`, `DataTable`, `Pagination`, `FilterBar`, `SearchInput`, `ConfirmDialog`, `FormField`, `LoadingState`, `EmptyState`, `ErrorState`, `ToastProvider`, `PermissionGuard`.
