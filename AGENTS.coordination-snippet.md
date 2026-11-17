<!-- DUAL_AI_COORDINATION_START -->
## Dual-AI operating model

The Product Owner approves sprint scope and material business or UI decisions.

Codex is the Integration Lead. Codex owns implementation, frontend, backend, database, DevOps, integration, and merge.

Antigravity is the Review Lead. Antigravity owns BA/Architecture, UI/UX, QA/Security, and browser testing.

Both leads must use the `mocgia_coordination` or `mocgia-coordination` MCP server for cross-team work:

- Read inbox and team status at session start, before assigning work, and after completing a task.
- Create or claim a task before changing project files.
- Lock the smallest relevant repository-relative file scope before editing.
- Never edit a path locked by the other lead.
- Release locks after verification, even when a task becomes blocked.
- Send handoffs with task ID, acceptance criteria, changed files, verification results, and commit SHA when available.
- Acknowledge messages after processing them.
- Record decisions only after the authorized decision maker has approved them.

Codex delegates implementation to its configured frontend, backend, database, and DevOps subagents. Antigravity delegates analysis and review to `ba-architect`, `ui-ux-designer`, `qa-security`, and its built-in browser agent.

The Coordination Hub is the operational message bus. SRS, Git history, API contracts, and approved decision records remain the sources of truth for product and code behavior.
<!-- DUAL_AI_COORDINATION_END -->
