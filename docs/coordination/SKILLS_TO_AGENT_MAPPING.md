# Skills to agent mapping — design readiness

Date: 2026-11-12. Owner: coordinator (/root). Task MG-006. Status: CONFIGURED / REVIEW (resumed browser QA completed; see QA report). SRS v1.0 and production stack remain pending approval.

## Shared authority and precedence

All four agents read AGENTS.md and relevant SRS requirements first. For Storefront visuals, the user explicitly selected `.agents/skills/mocgia-premium-design/SKILL.md` as shared authority. Apply `frontend-design` for supporting visual craft; if generic examples disagree with the premium direction, keep the premium direction while preserving SRS and accessibility requirements. Skills do not select a production stack or override project gates.

Existing `.codex/agents/*.toml` developer instructions now carry role-specific skill paths. The four running agents were also explicitly briefed with those paths; future runs should load the updated definitions. Runtime catalog auto-discovery is host-owned: repairing a file does not prove the current catalog refreshed.

## UI/UX — MG-007

- Primary: mocgia-premium-design; frontend-design.
- Supporting: web-design-guidelines for requested reviews; imagegen only when raster generation materially helps and its skill has been read.
- Owns: docs/design/PREMIUM_DESIGN_SYSTEM.md, COMPONENT_GUIDELINES.md, homepage-prototype/**.
- Produces: Vietnamese-capable typography, tokens, responsive composition, component states, homepage visual prototype and fixes from QA.
- Acceptance: 320px and up, clear commerce information, normal-content-first, keyboard, reduced motion, design coherence.

## Frontend — MG-008

- Primary: mocgia-premium-design; frontend-design.
- Conditional: vercel-react-best-practices when React/Next.js is approved and used; vercel-composition-patterns when designing reusable React component APIs; web-design-guidelines for requested audits.
- Owns: docs/design/ANIMATION_SPECIFICATION.md; docs/architecture/ADR-006-MOTION-PROPOSAL.md.
- Produces: GSAP editorial ownership, Motion interaction ownership, optional Lenis analysis, cleanup/fallback contracts, per-screen motion recipes and measurable budgets.
- Current scope: proposal only. No installed animation packages, production scaffold, shared API contracts or storefront application.

## QA — MG-009

- Primary: web-design-guidelines (fetch latest source before each review); mocgia-premium-design as visual acceptance.
- Supporting: frontend-design; installed computer-use:computer-use with mandatory guidance/API/confirmation references before native automation.
- Owns: docs/quality/HOMEPAGE_PROTOTYPE_QA.md; docs/quality/prototype-evidence/**.
- Produces: independent actual-browser desktop/mobile evidence, interaction/focus/reflow/reduced-motion checks and fixes/retests.
- Acceptance: separate measured/observed/source-inspected/untested evidence; no invented screen-reader, crossbrowser or Core Web Vitals pass.

## DevOps — MG-006

- Primary responsibility: skill inventory/metadata/reference validation and reproducible local-only preview. No dedicated DevOps skill is installed in the project.
- Supporting: mocgia-premium-design for asset/motion budgets; Sites local-preview guidance for the buildless local prototype, with no hosting; React best-practices only when relevant to an approved stack.
- Owns: docs/operations/SKILLS_INVENTORY.md; docs/operations/PROTOTYPE_RUNBOOK.md.
- Produces: installed versus catalog-exposed distinction, lock coverage/duplicates/limits, loopback preview readiness and teardown procedure.
- No unsolicited installation, dependency/lockfile mutation, credentials, cloud registration or deployment.

## Coordinator / integration owner

Owns shared task/decision records, this mapping, four role definitions and narrow existing-skill repairs. Uses skill-creator for skill repair and official OpenAI documentation only for skills setup guidance. Canvas is unnecessary here because the requested deliverables are existing-project documentation and a concrete homepage prototype rather than a separate analytical display. No new agents or skills are installed.

## Configuration findings and verification

- mocgia-premium-design existed locally but was absent from the injected session skills catalog. Found leading CRLF before YAML frontmatter and literal M?c Gia strings. Removed the leading blank line and restored UTF-8 Mộc Gia; preserved design instructions and automatic invocation defaults.
- frontend-design ended with the literal truncated word pric; completed it as price. without changing the visual direction.
- skills-lock.json covers three upstream Vercel skills; custom premium/frontend-design are locally maintained and were not inserted into a third-party lock without a source or established hash scheme.
- Existing role model choices, agent concurrency settings and unrelated role ownership are preserved. Coordinator-only writes to shared records now remove the previous conflicting per-agent logging instruction.
- All installed skill details and validation limits: ../operations/SKILLS_INVENTORY.md. Official skill anatomy: https://learn.chatgpt.com/docs/build-skills . Local metadata repair is independently checked below; a new session is needed to observe any host catalog refresh.

## Approval boundary

User authorized skills configuration, design specs and an isolated homepage prototype with browser QA. User has not approved SRS, ADR-001 stack, ADR-006 motion stack or full storefront implementation. The prototype does not authorize Sprint 1 application work. Approval is requested only after the concrete review package is delivered; earlier API/ERD/SRS gates remain applicable.

TASK: MG-006. SRS REFS: AGENTS.md; sections 10, 12-15. FILES CHANGED: this mapping, four .codex agent definitions, two existing SKILL.md repairs, shared task/decision records. TESTS: All eight TOML files parse; five project skill UTF-8/frontmatter-start/name/description checks pass. Full PyYAML validator unavailable; see DESIGN_READINESS_REVIEW.md. DEPENDENCIES: MG-007..009 and installed skill paths. RISKS: host skill catalog refresh and unapproved architecture. STATUS: CONFIGURED / REVIEW (resumed browser QA completed; see QA report).