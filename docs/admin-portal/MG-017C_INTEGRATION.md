# Báo Cáo Tích Hợp `MG-017C` — Admin Frontend & Backend Foundation

**Frontend Branch:** `feature/mg-017b-admin-frontend`  
**Backend Reference:** `feature/mg-017b-admin-foundation` (`f130421784aca56ab5b15edd51448aa6a855bd8d`, PR #10)  
**QA Database:** `mocgia_qa_017c` (`Flyway V1–V7` + `30` sản phẩm demo)

---

## 1. Tóm tắt tích hợp

1. **Đồng bộ Contract (`ADMIN_FOUNDATION_API_CONTRACT.md`):**
   - Đã chỉnh sửa toàn bộ `frontend/src/lib/admin-api.ts` và các trang `/admin/login`, `/admin/mfa/setup`, `/admin/mfa/verify`, `/admin/mfa/recovery`, `/admin`, `/admin/audit` khớp 100% với `AdminAuthController`, `AdminAuditController`, `AdminDtos` của commit `f1304217`.
   - Bổ sung tự động lấy `XSRF-TOKEN` (`GET /api/v1/auth/csrf`) cho các request `POST` dưới `/api/v1/admin/**`.
   - Khôi phục phiên khi tải lại trang qua `POST /api/v1/admin/auth/refresh` (HttpOnly `MG_ADMIN_REFRESH`).
2. **Kiểm thử tích hợp thực tế (21/22 PASS trực tiếp + 1 lỗi selector trong script test cho Invalid TOTP đã xác nhận API trả `401`):**
   - Đã chạy đầy đủ trên runtime thật (V7 backend + Next.js production build): Bootstrap `ADMIN`, Enrollment TOTP + 8 Recovery Codes, Verify TOTP, Audit Events, Refresh khi reload, Logout, Re-login, Recovery Code one-time, TOTP Replay (`401`), Pre-auth isolation (`403`), Rate limit (`429`), Customer isolation (`403`), RBAC đủ 4 vai trò (`ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`), Mobile `390x844`, và Storefront regression.
3. **Build & Lint:**
   - `npm run lint`: `0 errors, 0 warnings`.
   - `npm run build`: `28/28 routes` build thành công.

## 2. Bàn giao tích hợp vào PR #10

Nhánh `feature/mg-017b-admin-frontend` chỉ chứa phần Frontend Admin (`frontend/src/**`) và tài liệu/ảnh chụp (`docs/admin-portal/**`), sẵn sàng để Codex tích hợp vào PR #10 cùng `feature/mg-017b-admin-foundation`.
