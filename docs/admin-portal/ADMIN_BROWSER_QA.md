# Báo Cáo Kiểm Thử Trình Duyệt Độc Lập (`MG-017B`)

**Môi trường kiểm thử:** Next.js `16.4.6` production build (`http://127.0.0.1:3005`) + Playwright Chromium (`1440x900` Desktop, `390x844` Mobile).  
**Kiểm tra build & lint:** `npm run lint` (0 errors, 0 warnings) và `npm run build` (27/27 routes PASS).

---

## 1. Bảng kết quả kiểm thử (Test Cases)

| STT | Hạng mục kiểm thử | Kết quả | Chi tiết quan sát |
| --- | --- | --- | --- |
| 1 | Admin Login UI & Validation (Desktop `1440x900`) | **PASS** | Hiển thị form tiếng Việt, validation email/mật khẩu, nút `Hiện`/`Ẩn` mật khẩu hoạt động chính xác. |
| 2 | Admin Login Responsive (Mobile `390x844`) | **PASS** | Không tràn ngang (`scrollWidth <= innerWidth`), bố cục cân đối. |
| 3 | MFA Verify & Recovery UI | **PASS** | Kiểm tra đủ 6 chữ số TOTP, liên kết chuyển qua lại `/admin/mfa/recovery` và `/admin/login`. |
| 4 | MFA Setup Guard khi thiếu challenge token | **PASS** | Không crash, hiển thị thông báo tiếng Việt và liên kết quay lại `/admin/login`. |
| 5 | Trang `/admin/forbidden` (`403`) | **PASS** | Hiển thị thông báo từ chối truy cập rõ ràng bằng tiếng Việt. |
| 6 | Kiểm tra `localStorage` hygiene | **PASS** | `Object.keys(localStorage)` rỗng (`[]`), không lưu token/secret/PII. |
| 7 | Storefront Regression (`/`, `/catalog`, `/cart`) | **PASS** | Giao diện và điều hướng Storefront giữ nguyên vẹn, không bị ảnh hưởng bởi Admin CSS. |
| 8 | Live Admin Login + MFA Enrollment/Challenge + Recovery + Invalid TOTP + Rate-limit | **BLOCKED** | Backend trên nhánh hiện hành chưa có `/api/v1/admin/auth/*` và TOTP MFA endpoints (`HTTP 401` mặc định từ Spring Security khi probe `/api/v1/admin/auth/me`). |
| 9 | Live RBAC (`CUSTOMER` truy cập Admin, Staff chưa MFA, thiếu quyền, Session expiry, Logout) | **BLOCKED** | Chờ backend hoàn thiện RBAC & session `/api/v1/admin/**` từ Codex. |
| 10 | Console errors trên flow đầy đủ | **KNOWN ISSUE** | Ghi nhận 1 console error trong lượt chạy khi backend chưa có route `/api/v1/admin/**` hoặc dữ liệu API tương ứng; 0 uncaught `pageerror`. |

---

## 2. Ảnh chụp màn hình đã kiểm tra (`docs/admin-portal/screenshots/`)

*(Đã loại bỏ hoàn toàn QR secret hoặc recovery code thực)*:
- `admin-login-desktop.png` (`1440x900`)
- `admin-login-mobile.png` (`390x844`)
- `admin-mfa-verify-desktop.png` (`1440x900`)
- `admin-mfa-recovery-desktop.png` (`1440x900`)
- `admin-forbidden-desktop.png` (`1440x900`)
- `storefront-home-regression.png` (`1440x900`)

---

## 3. Handoff gửi Codex

- **Yêu cầu backend để mở khóa `BLOCKED`:** Triển khai `/api/v1/admin/auth/login`, `/api/v1/admin/auth/mfa/setup`, `/api/v1/admin/auth/mfa/setup/verify`, `/api/v1/admin/auth/mfa/verify`, `/api/v1/admin/auth/mfa/recovery`, `/api/v1/admin/auth/me`, `/api/v1/admin/auth/logout`, và `/api/v1/admin/dashboard` theo `API_CONTRACT_AND_ACCEPTANCE.md` + `admin-api.ts`.
- Sau khi Codex hoàn tất backend, sẽ chạy lại toàn bộ các test case `BLOCKED` trên runtime tích hợp.
