# Cài đội Codex + Antigravity cho Mộc Gia Commerce

Bộ cài này bổ sung Coordination Hub và đội Antigravity vào cấu trúc hiện tại. Nó không xóa `.agents/skills`, `.codex/agents`, `.github` hoặc `.vscode`.

## Cài đặt trên Windows

1. Sao lưu hoặc commit repo hiện tại.
2. Giải nén toàn bộ nội dung ZIP vào gốc `mocgia-commerce`. Cho phép merge thư mục `.agents`; các file được thêm nằm trong `.agents/agents` và `.agents/rules`.
3. Mở PowerShell tại gốc repo rồi chạy:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\setup-dual-ai.ps1
```

Script giữ nguyên agent Codex hiện có, thêm MCP vào `.codex/config.toml`, tạo hoặc cập nhật `.agents/mcp_config.json`, bổ sung quy tắc vào `AGENTS.md`, cập nhật `.gitignore` và chạy test.

Nếu file cấu hình đã tồn tại, script tạo bản `.backup-<timestamp>` trước khi thay đổi nội dung liên quan.

## Khởi động hai lead

Mở hai PowerShell tại cùng gốc repo.

Terminal 1:

```powershell
codex
```

Dán nội dung `coordination/prompts/CODEX_LEAD.md` làm prompt khởi động.

Terminal 2:

```powershell
agy
```

Dán nội dung `coordination/prompts/ANTIGRAVITY_LEAD.md` làm prompt khởi động.

Trong Antigravity, dùng `/agents` để thấy `ba-architect`, `ui-ux-designer` và `qa-security`. Dùng `/mcp` để kiểm tra `mocgia-coordination`.

## Kiểm tra trao đổi trực tiếp

Giao cho Codex:

> Dùng Coordination Hub gửi cho Antigravity tin nhắn tiêu đề `PING-001`, yêu cầu rà soát luồng đăng nhập và đăng ký. Sau đó báo message ID.

Giao cho Antigravity:

> Đọc inbox trong Coordination Hub, xử lý tin `PING-001`, acknowledge tin nhắn và gửi phản hồi cho Codex.

Quay lại Codex:

> Đọc inbox và tóm tắt phản hồi mới nhất từ Antigravity.

## Phạm vi mặc định

- Codex quản lý frontend, backend, database, DevOps, tích hợp và merge.
- Antigravity quản lý BA/Architecture, UI/UX, QA/Security và browser testing.
- Product Owner phê duyệt phạm vi sprint cùng các thay đổi nghiệp vụ hoặc giao diện quan trọng.

Xem `coordination/PROTOCOL.md` để biết vòng đời task và nội dung handoff bắt buộc.

## Điểm cần biết

Tin nhắn là pull-based. AI nhận cần đang chạy và gọi `inbox`; Hub không thể tự bật một terminal hoặc tự đánh thức một phiên đã đóng. Hai prompt khởi động đã yêu cầu kiểm tra inbox ở các điểm chuyển giao.
