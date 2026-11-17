# Coordination Hub

MCP server này cho phép Codex và Antigravity dùng chung task board, inbox, file lock và decision log. Server chỉ dùng thư viện chuẩn của Python và không cần cài package.

Mỗi AI khởi động một tiến trình `server.py` riêng bằng stdio. Hai tiến trình giao tiếp gián tiếp qua cùng một file SQLite được đặt bởi `COORDINATION_DB_PATH`.

Các công cụ chính gồm `send_message`, `inbox`, `create_task`, `claim_task`, `update_task`, `lock_files`, `release_files`, `record_decision` và `get_team_status`.

Không commit thư mục `.coordination/`. File cơ sở dữ liệu có thể chứa nội dung task và tin nhắn nội bộ của dự án.

Chạy kiểm thử:

```powershell
python -m unittest discover coordination\hub\tests -v
```

Kiểm tra MCP trong từng công cụ:

```powershell
codex mcp list
```

Trong Antigravity, mở `/mcp` rồi kiểm tra server `mocgia-coordination` có trạng thái hoạt động.
