# Quy trình phối hợp hai đội AI

## Vai trò

| Thành viên | Quyền sở hữu |
|---|---|
| Product Owner | Phạm vi sprint, nghiệp vụ và thay đổi giao diện quan trọng |
| Codex Lead | Triển khai, tích hợp, kiểm thử kỹ thuật và merge |
| Antigravity Lead | BA/Architecture, UI/UX, QA/Security và browser test |

## Vòng đời task

1. Một lead tạo task với mô tả, tiêu chí hoàn thành, owner, dependencies và file scope.
2. Owner claim task nếu task chưa được gán.
3. Owner lock các file cần sửa. Hub từ chối đường dẫn trùng hoặc nằm trong phạm vi đã bị khóa.
4. Owner giao việc cho subagent thuộc đội mình và cập nhật trạng thái `in_progress`.
5. Khi cần đội còn lại, owner gửi tin có task ID. Bên nhận đọc inbox, xử lý và acknowledge.
6. Codex gửi `review_requested` cho Antigravity sau khi triển khai và kiểm tra.
7. Antigravity gửi kết quả review hoặc nghiệm thu. Codex sửa phát hiện và cập nhật task.
8. Owner release file lock và đánh dấu `done` sau khi thỏa tiêu chí hoàn thành.

## Trạng thái task

`backlog` → `claimed` → `in_progress` → `review_requested` → `done`

Task có thể chuyển sang `blocked` hoặc `cancelled` khi phù hợp.

## Nội dung handoff tối thiểu

- Task ID và mục tiêu.
- Các yêu cầu SRS liên quan.
- File đã đổi hoặc file cần review.
- Lệnh kiểm tra và kết quả.
- Commit SHA nếu có.
- Phát hiện, rủi ro hoặc quyết định cần Product Owner phê duyệt.

## Giới hạn giao tiếp

Hub dùng mô hình inbox. Tin nhắn được lưu ngay, nhưng AI nhận chỉ xử lý khi phiên của nó đang chạy và gọi `inbox`. Vì vậy prompt của hai lead yêu cầu kiểm tra inbox tại các điểm chuyển giao. Hub không tự khởi động một phiên AI đang tắt.

## Git & Single Workspace Policy (MG-POLICY-001)

Theo quyết định `MG-POLICY-001` của Product Owner (2026-12-07):
- Không tạo thêm folder dự án, không clone repository, không tạo Git worktree mới.
- Tiếp tục thực hiện `MG-018G` trong thư mục `mocgia-commerce-mg-018g` hiện có.
- Không tự ý xóa các worktree cũ.
- Phối hợp qua Coordination Hub (`file_locks`) để tránh chỉnh sửa đồng thời cùng file hoặc tự ý `git checkout` / switch branch khi agent kia đang làm việc.
- Sau khi `MG-018G` được nghiệm thu, chuyển sang thư mục `mocgia-commerce` chính theo hướng dẫn của Integration Lead (Codex).
