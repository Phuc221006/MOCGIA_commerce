# Storefront design readiness review

> **Current status — 2026-11-13:** The user approved the design direction and animation specification, and explicitly authorized resumed Homepage browser QA. MG-010 browser review was performed with agent-browser 0.42.0 and Chrome 157 on desktop and mobile. Screenshots are in [screenshots](screenshots/); current findings are in the [QA report](../quality/HOMEPAGE_PROTOTYPE_QA.md). Open findings include story-text contrast 4.46:1 below 4.5:1, a non-landmark preview banner, and visibly misaligned Vietnamese marks in an italic heading. The earlier blocked-browser status below is a historical snapshot, superseded by MG-010. User has expressly prohibited Storefront implementation until further approval; production stack and SRS remain unapproved.

## Historical readiness snapshot, before resumed QA

Started: 2026-11-12. Documentation handoff: 2026-11-13 (Asia/Saigon). Coordinator: /root. Status: DESIGN PACKAGE READY FOR REVIEW; REAL-BROWSER QA BLOCKED. SRS v1.0, production stack and full Storefront implementation remain unapproved.

## Deliverables

1. [Skills-to-agent mapping](SKILLS_TO_AGENT_MAPPING.md) and [all installed skill files](../operations/SKILLS_INVENTORY.md).
2. [Design tokens and typography](../design/PREMIUM_DESIGN_SYSTEM.md).
3. [Component design guidelines](../design/COMPONENT_GUIDELINES.md).
4. [Homepage, PLP, PDP and Cart animation specification](../design/ANIMATION_SPECIFICATION.md) and [ADR-006 proposal](../architecture/ADR-006-MOTION-PROPOSAL.md).
5. [Homepage visual prototype](../design/homepage-prototype/index.html), with [local preview instructions](../operations/PROTOTYPE_RUNBOOK.md).
6. [Independent QA report](../quality/HOMEPAGE_PROTOTYPE_QA.md). Read its limitations before considering implementation approval.

The homepage is an isolated buildless design artifact using illustrative imagery/products/prices. It contains local sample filtering and menu interactions; no backend, checkout, payment, order, stock, reservation or admin functionality was implemented. External Unsplash imagery requires network access and is temporary. No hosted site or production deployment was created.

## Skills and ownership

DevOps found 60 skill files: 5 project, 16 user, 5 system, 2 bundled-plugin cache, 26 curated-plugin cache, 6 primary-runtime cache. Cached presence does not prove runtime availability. The session catalog omitted the locally installed premium skill; explicit paths were added to the four existing role definitions. A fresh-session catalog refresh has not been observed.

UI/UX owns premium visual system/components/prototype; Frontend owns motion architecture/specification; QA owns independent browser/source review and defects; DevOps owns inventory/preview operations. The coordinator alone owns shared records and configuration integration. All use mocgia-premium-design as Storefront visual authority; role-specific supporting skills are recorded in the mapping. No skills or packages were installed and skills-lock.json was preserved.

Narrow existing-skill repairs: premium leading blank line before YAML removed and UTF-8 brand restored; frontend-design truncated final word completed. The system skill-creator guidance governed these repairs. All seven role TOML files plus project config parse with Python tomllib. Five project skills pass UTF-8, byte-zero YAML delimiter and required name/description presence checks; these checks do not claim full YAML semantic validation of all cached plugins. The bundled quick_validate.py requires unavailable PyYAML, so no pass from that validator is claimed and no dependency was installed merely for it.

## Proposed visual and motion direction

Quiet Luxury/Japandi/Contemporary Editorial: warm paper/ivory, oak and walnut accents, charcoal text, generous spacing and interior photography. System serif/sans fonts provide a dependency-free prototype; production Vietnamese-complete font choices and assets remain proposals. Semantic state colors require text/icon support and actual-context contrast validation.

Motion proposal: CSS for simple transitions, optional GSAP ScrollTrigger on nonessential editorial image wrappers, Motion for interactive controls contingent on React approval; native scrolling baseline. Lenis is off by default. No shared property ownership, essential-content entrance gates or animation-derived commerce truth. Timings are 160/240/480 ms with documented interruption, focus, keyboard and reduced-motion fallbacks. Four full-screen recipes and lifecycle/SSR cleanup contracts are specified.

SRS NFR-PERF-01 requires mobile PLP/PDP field LCP p75 <=2.5 s. Additional INP <=200 ms, CLS <=0.1, <=45 KiB incremental motion code, <=200 KiB initial first-party JS and frame/transfer budgets are proposed targets, not measured prototype results. The specification defines measurement conditions and distinguishes lab runs from field data.

## Verification and browser limitation

Coordinator: all eight TOML files parse; five project skill metadata/UTF-8 checks pass; prototype JavaScript syntax and source text checks pass. QA separately inspected structure/anchors/labels/imagery and calculated selected solid-color contrast ratios; see the QA report for precise observations and remaining issues. Source fixes were sent to UI/UX and re-inspected; no source inspection counts as a browser retest.

The real-browser attempt discovered Chrome and an isolated QA window. The tool reported an app-approval timeout, then explicitly reported that physical Escape stopped Computer Use. Browser automation stopped; no alternative route was used to bypass that stop. No prototype desktop/mobile browser passes, screenshots, screen-reader test, rendered contrast measurement, console/network audit or Core Web Vitals results are claimed. DevOps records local HTTP checks and teardown separately; a successful HTTP response is not browser QA.

Frontend peer review confirms general token/engine/fallback alignment and raised navigation focus, smooth scrolling, hover and sample-link wording for UI correction. UI/UX accepted ADR-006 in principle subject to approval, distinguishing the inline prototype navigation from future modal drawers. QA accepted the motion specification as a testable proposal, not runtime evidence. Final source disposition is in the independent QA report. DevOps peer review requires a versioned reference build, exact browser/device/network/cache profile and consistent compression/transfer accounting before benchmarks; matched motion-on/off traces support diagnostic CLS comparisons without claiming field causality. Those are measurement-method requirements for the proposed future implementation, not completed runtime tests.

## Approval gate and next action

This package is ready for user review, while MG-009 real-browser validation remains BLOCKED. Resume Computer Use only after the user explicitly permits it following the physical Escape stop. Then complete desktop/mobile screenshots, 320px reflow, keyboard/focus, 200% zoom, reduced-motion, no-JS and interaction checks, resolve defects and issue a fresh QA result.

Before full Storefront implementation, obtain explicit user approval of the concrete visual/motion package and production stack; existing SRS, API-contract/ERD and phase gates remain in force. Approving this design direction alone does not close the unapproved architecture or business-policy gates. No approval or sign-off is invented here.

## Required task report

TASK: MG-006 skills configuration/validation, MG-007 visual design/prototype, MG-008 motion proposal, MG-009 independent QA.

SRS REFS: source docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx (pending approval); FE-01..04; NFR-PERF-01/-08; NFR-A11Y-01..05; NFR-UX-01..04; applicable section 10 browser requirements; AGENTS.md phase gates. Requirement status is unchanged.

FILES CHANGED: two existing .agents skill files; four existing .codex role definitions; TASK_BOARD.md, DECISIONS.md, SKILLS_TO_AGENT_MAPPING.md and this review; SKILLS_INVENTORY.md and PROTOTYPE_RUNBOOK.md; PREMIUM_DESIGN_SYSTEM.md, COMPONENT_GUIDELINES.md and ANIMATION_SPECIFICATION.md; homepage-prototype/index.html, styles.css and prototype.js; ADR-006-MOTION-PROPOSAL.md; HOMEPAGE_PROTOTYPE_QA.md. No lockfile, application scaffold, migration or deployment configuration changed.

TESTS: TOML parsing, project skill metadata/UTF-8 checks, JS syntax, source structure/anchor review, selected static color-contrast calculations, local HTTP readiness checks (see runbook). Actual browser tests BLOCKED; complete current findings and test classifications are in the QA report.

DEPENDENCIES: user review; resumed browser authorization/access; approved SRS/stack/API contract/ERD and business/brand decisions before relevant implementation; approved production imagery/fonts.

RISKS: browser/mobile interaction and visual quality unverified, temporary external images and missing responsive source sets, unresolved production asset rights, field/lab performance unmeasured, host skill catalog refresh unverified, unapproved business/architecture decisions.

STATUS: MG-006 configured/validated within reported limits; MG-007 and MG-008 REVIEW; MG-009 browser validation BLOCKED. Full Storefront implementation NOT STARTED and AWAITING EXPLICIT USER APPROVAL plus applicable gates.
Final integration verification (2026-11-13): all 9 deliverable links in this review resolve locally; all 8 TOML files parse; all 5 project skills pass the explicitly scoped metadata checks; final prototype JS syntax passes. Prototype HTML/CSS/JS total 19,154 bytes on disk, excluding external image responses; this is not compressed transfer or production bundle evidence. QA report persisted with browser blocked, source findings and final source checks. No prototype screenshot exists or is claimed.
