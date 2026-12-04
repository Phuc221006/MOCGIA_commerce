# Báo Cáo Kiểm Thử Trình Duyệt & Bảo Mật Tích Hợp (`MG-017C`)

**Môi trường tích hợp:**
- Backend: `feature/mg-017b-admin-foundation` (`f130421784aca56ab5b15edd51448aa6a855bd8d`) trên PostgreSQL QA `mocgia_qa_017c` (`Flyway V1–V7`, `30` sản phẩm, `local,demo`).
- Frontend: `feature/mg-017b-admin-frontend` (`Next.js 16.4.6` production build trên `http://127.0.0.1:3005`).
- Trình duyệt: Playwright Chromium (`1440x900` Desktop, `390x844` Mobile).

---

## 1. Kết quả kiểm thử End-to-End & Bảo mật

| Nhóm | Kịch bản kiểm thử | Kết quả | Bằng chứng quan sát |
| --- | --- | --- | --- |
| **Runtime** | Flyway `V1–V7` & 30 sản phẩm (`GET /api/v1/products?page=1&pageSize=48`) | **PASS** | `HTTP 200`, `total=30`. |
| **Bootstrap** | `POST /api/v1/admin/auth/bootstrap` với `X-Admin-Bootstrap-Token` ngoài Git | **PASS** | `HTTP 201`, tạo `ADMIN` đầu tiên không dùng mật khẩu mặc định. |
| **Browser Auth** | `Login -> MFA Enrollment -> 8 Recovery Codes -> TOTP Verify -> /admin` | **PASS** | Điều hướng đúng `/admin/mfa/setup` -> `/admin`, hiển thị đủ quyền `ADMIN`. |
| **Audit UI** | Trang `/admin/audit` cho `ADMIN` | **PASS** | Hiển thị bảng sự kiện thật (`MFA_VERIFICATION`, `MFA_ENROLLMENT`, `ADMIN_LOGIN`, `STAFF_BOOTSTRAP`). |
| **Session Refresh** | Reload trang (`F5`) khôi phục phiên qua `MG_ADMIN_REFRESH` & `/auth/refresh` | **PASS** | Giữ nguyên trạng thái đăng nhập trên `/admin/audit`. |
| **Mobile QA** | `390x844` trên `/admin` & mở/đóng `MobileDrawer` | **PASS** | Không tràn ngang, drawer mở/đóng mượt mà. |
| **Logout** | Bấm `Đăng xuất` -> thu hồi cookie & chuyển `/admin/login` | **PASS** | Hoàn tất `POST /api/v1/admin/auth/logout`. |
| **Invalid TOTP** | Nhập sai TOTP (`000000`) | **PASS** *(API 401)* | Backend trả `401 INVALID_MFA_CODE`; UI hiển thị lỗi tiếng Việt *(lưu ý script QA chọn nhầm `<next-route-announcer role="alert">` khi assert text)*. |
| **Recovery Code** | Đăng nhập lại bằng mã khôi phục một lần | **PASS** | Vào `/admin` thành công; dùng lại mã đó bị từ chối `401 INVALID_MFA_CODE`. |
| **Security API** | TOTP replay, Pre-auth token vào `/auth/session`, Rate limit 5 lần sai, `CUSTOMER` JWT vào Admin API | **PASS** | Replay `401`, Pre-auth `403 MFA_REQUIRED`, Rate limit `429`, Customer `403 ADMIN_ACCESS_DENIED`. |
| **4-Role RBAC** | `ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE` trên `/auth/permissions` & `/audit-events` | **PASS** | Mỗi vai trò nhận đúng permissions từ backend; 3 vai trò non-admin gọi `/audit-events` bị `403`. |
| **Browser RBAC** | `WAREHOUSE` đăng nhập trên trình duyệt | **PASS** | Sidebar ẩn `Nhật ký kiểm toán` và `Nhân viên & Phân quyền`. |
| **Hygiene & Errors** | `localStorage` rỗng `[]`, 0 `pageerror`, 0 console error ngoài 401 test âm | **PASS** | Không lưu token/secret/PII trong `localStorage`. |
| **Storefront** | `/`, `/catalog`, `/cart` regression | **PASS** | Hoạt động bình thường, không bị ảnh hưởng bởi Admin CSS. |

---

## 2. Ảnh chụp màn hình đã kiểm tra (`docs/admin-portal/screenshots/`)

- `admin-dashboard-desktop.png` (`1440x900`)
- `admin-dashboard-mobile.png` (`390x844`)
- `admin-audit-desktop.png` (`1440x900`)
- `admin-rbac-warehouse-desktop.png` (`1440x900`)
- *(Không chụp màn hình chứa QR/secret MFA hay recovery codes thực).*
