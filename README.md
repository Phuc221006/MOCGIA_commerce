# Codex starter for Mộc Gia Commerce

Copy `.codex/`, `AGENTS.md`, and `docs/coordination/` into your repository. Create `docs/SRS/` and copy the original uploaded SRS as `MocGia_SRS_v1.0.docx`. The SRS is NOT included in this zip.

Windows PowerShell: `npm install -g @openai/codex`, then `codex --version`; `codex login`; `codex` from repository root.

Start prompt: "Read AGENTS.md and docs/SRS/MocGia_SRS_v1.0.docx. Spawn ba_architect, database and ui_designer for independent read-only/plan tasks. Follow the task board. Do not write production code yet. Summarize open decisions and propose one approved MVP vertical slice."

Notes: Built-in agent communications are not a public group chat; shared task/decision files are the durable common board. Files in shared workspace need scoped ownership to avoid conflicts. Model selection is deliberately unpinned; check available model IDs and set only supported ones. Docx ingestion in your local CLI may require extracting it to Markdown; request that from the coordinator first if reading fails.
