# Installed AI skills inventory

Task MG-006. Readiness snapshot: 2026-11-12. Scope: skills reachable in this Windows project/account and cached plugin trees. A file being cached does not prove the plugin is enabled for another session. SRS v1.0 is pending approval; skill use does not approve its requirements or the application stack.

## Discovery and counts

| Scope | Count | Discovery root |
|---|---:|---|
| Project-local | 5 | `.agents/skills/*/SKILL.md` |
| User-installed | 16 | `C:/Users/pkppx/.agents/skills/*/SKILL.md` |
| Codex system | 5 | `C:/Users/pkppx/.codex/skills/.system/*/SKILL.md` |
| Bundled plugin cache | 2 | `.codex/plugins/cache/openai-bundled/**/SKILL.md` |
| Curated plugin cache | 26 | `.codex/plugins/cache/openai-curated-remote/**/SKILL.md` |
| Primary runtime plugin cache | 6 | `.codex/plugins/cache/openai-primary-runtime/**/SKILL.md` |
| **Total files** | **60** | Distinct files, not a claim that every cached plugin is currently active |

The session's available-skills catalog exposes the project skills `frontend-design`, `vercel-composition-patterns`, `vercel-react-best-practices`, and `web-design-guidelines`, but omits the project-local `mocgia-premium-design`. Several user/system skills are exposed through the catalog. Cached plugin files were inspected on disk; runtime availability should be determined from the current tool/skill catalog. `mocgia-premium-design` remains the required shared Storefront authority and should be named explicitly in each relevant agent config.

## Project-local skills

| Name | Purpose / assignment | Path |
|---|---|---|
| `mocgia-premium-design` | Shared visual authority: UI/UX, Storefront frontend, QA visual review | `.agents/skills/mocgia-premium-design/SKILL.md` |
| `frontend-design` | High-craft layout, typography, responsiveness and motion: UI/UX + Frontend | `.agents/skills/frontend-design/SKILL.md` |
| `vercel-react-best-practices` | React/Next performance when selected stack is approved: Frontend | `.agents/skills/vercel-react-best-practices/SKILL.md` |
| `vercel-composition-patterns` | React component API/composition when relevant: Frontend | `.agents/skills/vercel-composition-patterns/SKILL.md` |
| `web-design-guidelines` | Current interface/accessibility review: QA, with UI corrections | `.agents/skills/web-design-guidelines/SKILL.md` |

## User-installed skills

| Name | Purpose |
|---|---|
| `babysit` | Keep an authorized PR merge-ready |
| `canvas` | Standalone analytical canvases |
| `create-hook` | Author Codex hooks |
| `create-rule` | Author persistent Codex rules |
| `create-skill` | Author/maintain skills |
| `create-subagent` | Author custom agent profiles |
| `find-skills` | Discover installable skills |
| `loop` | Repeat a task on a schedule |
| `migrate-to-skills` | Migrate rules/commands into skills |
| `sdk` | Codex SDK integrations |
| `shell` | Explicit `/shell` command execution |
| `skill-creator` | Create or improve skills |
| `split-to-prs` | Split work into reviewable PRs |
| `statusline` | Configure CLI statusline |
| `update-cli-config` | Configure CLI preferences |
| `update-cursor-settings` | Configure editor settings |

## Codex system skills

`imagegen` (image generation), `openai-docs` (official OpenAI product/API and Codex documentation), `review-agent` (defect-first read-only review), `skill-creator` (skill authoring), `skill-installer` (install skills). Locations: `C:/Users/pkppx/.codex/skills/.system/<name>/SKILL.md`.

## Cached plugin skills

These names and roots are present on disk; current-session availability remains dependent on enabled plugin configuration.

- Bundled: `computer-use`, `visualize`.
- Curated: `artifact-template-analytics-dashboard`, `artifact-template-business-review`, `artifact-template-design-report`, `artifact-template-experiment-analysis`, `artifact-template-financial-budget`, `artifact-template-investment-committee-memo`, `artifact-template-legal-memorandum`, `artifact-template-market-trends-report`, `artifact-template-minimal-letterhead`, `artifact-template-operating-calendar`, `artifact-template-operating-review`, `artifact-template-project-kickoff`, `artifact-template-project-tracker`, `artifact-template-sales-pipeline`, `artifact-template-simple-dark-mode`, `artifact-template-simple-light-mode`, `artifact-template-strategy-memorandum`, `artifact-template-system-design`, `artifact-template-team-alignment`, `artifact-template-three-statement-forecast`, `plugin-management`, `sites`, `sites-remix`, `create-pet`, `pets`, `update-pet`.
- Primary runtime: `documents`, `pdf`, `Presentations`, `excel-live-control`, `Spreadsheets`, `template-creator`.

Each plugin file is under its package/version folder in `C:/Users/pkppx/.codex/plugins/cache/` and has a `skills/<skill-name>/SKILL.md` (or bundled equivalent). `computer-use` is the appropriate QA browser skill when controlling Windows UI; its `docs/guidance.md` and `docs/confirmations.md` are required before UI actions. The current task can use the CUA browser tool directly if available; no production Sites workflow applies.

## Front matter and lockfile validation

- Enumerated 60 `SKILL.md` files across the six roots above. All enumerated files had YAML front matter delimiters. The five project skills use the expected `name` / `description` metadata shape, although `vercel-composition-patterns` uses a YAML block description. The remaining metadata varies by publisher.
- Validation after coordinator repair: Python `tomllib` parsed `.codex/config.toml` and all seven `.codex/agents/*.toml` files (8 files total). The premium skill starts with `---` and UTF-8 decoding succeeds; the frontend-design file ends with the complete word `price.`.
- `skills-lock.json` lists exactly three GitHub-source project skills: `vercel-composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`. The local `mocgia-premium-design` and `frontend-design` are not lockfile entries, so the lockfile is not a complete inventory; it only records the three managed dependencies. Hash values are recorded, but this audit did not verify the publisher's hash algorithm or compare remote commits. No lockfile changes are proposed.
ercel-composition-patterns, 
ercel-react-best-practices, web-design-guidelines. The local mocgia-premium-design and 
rontend-design are not lockfile entries, so the lockfile is not a complete inventory; it only records the three managed dependencies. Hash values are recorded, but this audit did not verify the publisher hash algorithm or compare remote commits. No lockfile changes are proposed.
- At initial discovery, the project-local premium skill had a leading blank line before YAML front matter and lossy `M?c Gia` text. The coordinator repaired the leading newline and UTF-8 brand text, then validated the file begins with `---` and decodes correctly. The `frontend-design` skill was also found truncated at `pric`; the coordinator restored `price`. No skill was newly installed.
- Project skill names are exact path identities. Use `.agents/skills/<name>/SKILL.md`; do not install duplicates at user scope.

## Recommended agent use

| Agent | Required skill set |
|---|---|
| UI/UX | `mocgia-premium-design` (shared authority), `frontend-design`; `web-design-guidelines` for self-review when useful |
| Frontend | `mocgia-premium-design` (shared authority), `frontend-design`, `vercel-react-best-practices`, `vercel-composition-patterns` when React and approved architecture apply |
| QA | `mocgia-premium-design` (shared visual acceptance), `web-design-guidelines`, `computer-use` only for native browser automation; report unsupported checks plainly |
| DevOps | No UI skill required for routine infrastructure. `sites` only for explicitly requested Sites hosting work; never infer deployment from a local prototype task |

For this readiness task, UI/UX owns the homepage prototype, Frontend owns motion architecture/specification (not app code), QA owns independent browser review and evidence, DevOps owns skill inventory and local preview runbook. Coordinator owns durable team decisions and role configuration.

## Task report

TASK: MG-006 installed-skill discovery and validation.
SRS REFS: FE-01; sections 10-15 and NFR-A11Y/NFR-UX references through existing `docs/design/UX_DISCOVERY.md`; phase gates in `AGENTS.md`.
FILES CHANGED: `docs/operations/SKILLS_INVENTORY.md`.
TESTS: Read-only enumeration and front matter/lockfile inspection; 60 skill files found. No package or application tests apply.
DEPENDENCIES: Project, user and Codex plugin skill directories; session skill catalog.
RISKS: Cached plugin presence does not establish runtime enablement; coordinator repaired and validated premium skill UTF-8/front matter and the truncated frontend-design ending; SRS and proposed stack remain unapproved.
STATUS: Inventory complete; role TOML parsed; browser review is tracked in the prototype QA report.




