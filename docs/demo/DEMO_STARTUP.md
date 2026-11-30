# Khởi động demo lớp học 01 12 2026

Demo chạy cục bộ với frontend `http://localhost:3001` và backend `http://127.0.0.1:8082`. Chỉ dùng PostgreSQL QA cô lập `mocgia_qa_004b` trên cổng loopback `55433`; không dùng dữ liệu, thẻ hay cổng thanh toán thật.

## Điều kiện

- Windows, JDK 21 tại `C:\Program Files\Java\jdk-21.0.10`, Node/npm và PostgreSQL QA đã được chuẩn bị theo `coordination/reports/RECOVERY-004B_QA_ENVIRONMENT.md`.
- Người chạy phải là Windows user đã có bí mật QA DPAPI cục bộ. Không sao chép hoặc ghi bí mật vào repository.
- Sau thay đổi backend, build JAR trước khi chạy: `Set-Location backend; .\mvnw.cmd -q -DskipTests package`.
- Sau thay đổi frontend, build trước khi chạy: `Set-Location frontend; $env:NEXT_PUBLIC_API_BASE_URL='http://127.0.0.1:8082'; npm.cmd run build`.

## Khởi động và kiểm tra

Từ repository root chạy:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\demo-start.ps1
```

Script chỉ khởi động backend/frontend QA nếu cổng tương ứng chưa có listener và sau đó kiểm tra Catalog API cùng trang Catalog. Nó không tạo/xóa database, container, volume hay dừng tiến trình có sẵn.

Mở `http://localhost:3001/catalog`. Luồng demo mục tiêu là Catalog/PDP → Cart → Checkout → COD hoặc Payment Simulator QA → Confirmation. Simulator chỉ khả dụng ở QA/demo profile, và kết quả thành công phải đến từ backend event đã xác minh, không phải state local của frontend.

## Dừng runtime do task sở hữu

Chỉ khi cần, dùng helper QA đã lưu PID riêng:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\.coordination\recovery-004b\stop-qa.ps1
```

Không dừng port 3000 hoặc tiến trình/container ngoài runtime QA.

## Assumptions của classroom demo

- SKU demo có tồn kho, phí giao demo cố định, reservation TTL 15 phút và payment simulator là giả định giới hạn của demo.
- Các giả định này chưa phải phê duyệt SRS hay chính sách production.
- Nếu helper DPAPI hoặc PostgreSQL QA không còn, không thay credential hay tạo database mới; khôi phục theo recovery report hoặc liên hệ Integration Lead.
