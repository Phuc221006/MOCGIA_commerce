# Phase 1 task board

## MG-015 Cart & Server-side Pricing Revalidation - 2026-11-17
- Owner: Codex Integration Lead. Status: IN_PROGRESS after MG-013B closure.
- Previous blocker MG015-B01 (missing catalog authority): RESOLVED by MG-013B V2/V3 and live Catalog/Pricing/Inventory APIs.
- Database owner: `/root/mg015_db_impl` -> V4 cart migration and schema documentation.
- Backend owner: `/root/mg015_backend_impl` -> `backend/src/main/java/com/mocgia/commerce/cart/**` and cart tests.
- Frontend owner: `/root/mg015_frontend_impl` -> `/cart`, cart components/API client and cart CSS only.
- Coordination mode: FILE_FALLBACK because Hub returns `Transport closed`.

## MG-013B Catalog, Pricing & Inventory Review - 2026-11-17
- Owner: Codex Integration Lead; Antigravity review owners: BA/Architect, UI/UX, QA/Security. Status: BLOCKED / REVIEW HANDOFF COMPLETE.
- Exclusive review files: `docs/discovery/MG013B_BA_REVIEW.md`, `docs/design/MG013B_CATALOG_PDP_STATE_REVIEW.md`, `docs/quality/MG013B_VERIFICATION_PLAN.md`; no production files changed.
- Repository finding: backend Catalog/Pricing/Inventory runtime and migrations are absent; frontend Catalog/PDP still use typed fixtures.
- Dependencies: approved physical catalog schema/migration, PostgreSQL APIs, fixture-removal adapter, then executable QA/browser verification.

## MG-013B Codex implementation - 2026-11-17
- Database owner: `/root/mg013b_db_impl` -> `backend/src/main/resources/db/migration/schema/V2__catalog_foundation.sql`, `backend/src/main/resources/db/migration/demo/V3__catalog_demo_data.sql`, `docs/data/MG013B_IMPLEMENTED_SCHEMA.md`.
- Backend owner: `/root/mg013b_backend_impl` -> `backend/src/main/java/com/mocgia/commerce/{catalog,pricing,inventory}/` and matching tests; no cart.
- Frontend owner: `/root/mg013b_frontend_impl` -> Catalog/PDP routes, components and API client only; no cart.
- Coordinator owns shared docs and integration. Dependencies: V2/V3 contract before backend integration; backend API before fixture removal verification.
- Result: implementation complete for Catalog/Pricing/Inventory authority; PostgreSQL, backend, live API and frontend lint/build evidence recorded in INTEGRATION_NOTES. Browser remains external-tooling blocked.

Updated: 2026-11-12. Source: docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx, v1.0 pending approval. All planning outputs are proposals, not approval evidence. Coordinator alone writes this board and DECISIONS.md. Agent messages are notifications only.

## MG-001 SRS discovery and MVP backlog
- Owner: ba_architect (/root/ba_review).
- SRS REFS: sections 1-15 and Appendices A-E; individual requirement mapping in deliverable.
- Deliverables / exclusive files: docs/discovery/BA_REVIEW.md; docs/discovery/MVP_BACKLOG.md.
- Dependencies: complete SRS; exchanges with MG-002/MG-003.
- Tests and acceptance: every functional requirement mapped; preserve MoSCoW; all A/Q decisions identified; dependency-ordered backlog with acceptance and risks.
- Done criteria: coordinator checks traceability and resolves peer comments; user review remains outstanding.
- Risks: unapproved SRS and business policies.
- Files changed: owned documentation delivered and persisted by coordinator. Status: REVIEW.

## MG-002 Data model and consistency analysis
- Owner: database (/root/database_review).
- SRS REFS: sections 3-9; BR-CAT-01..04, BR-INV-01..04, BR-REF-01..02, DR-01..10; UC-04..10.
- Deliverable / exclusive file: docs/data/DATA_MODEL_PROPOSAL.md.
- Dependencies: SRS; MG-001; peer review by BA and coordinator.
- Tests and acceptance: conceptual ERD, SKU uniqueness, ledger reconstruction, atomic reservation, expiry/payment race, refund/return concurrency and transaction boundary verification scenarios.
- Done criteria: data-model peer review recorded; unresolved policy clearly open; no migration implementation.
- Risks: warehouse/allocation and made-to-order policies unresolved.
- Files changed: owned documentation delivered and persisted by coordinator. Status: REVIEW.

## MG-003 User journeys and UI requirements
- Owner: ui_designer (/root/ui_review).
- SRS REFS: sections 2.4-2.5, 6-7, 10.5-10.6 and 11; FE-01..09, AD-01..10.
- Deliverable / exclusive file: docs/design/UX_DISCOVERY.md.
- Dependencies: SRS; MG-001; API/data review exchanges.
- Tests and acceptance: all 19 SRS screen groups, responsive >=320px, checkout <=4 steps, accessibility, exception states and policy dependencies.
- Done criteria: peer feedback integrated; required behavior separated from visual proposals.
- Risks: guest checkout, fees, brand and customer status copy unresolved.
- Files changed: owned documentation delivered and persisted by coordinator. Status: REVIEW.

## MG-004 API contract design
- Owner: backend (future assignment; no active agent).
- SRS REFS: section 9; FR-CHK-07..08, FR-PAY-02..06; NFR-SEC-06.
- Exclusive future scope: docs/api/openapi.yaml. No API code or shared types yet.
- Dependencies: MG-001/MG-002; architecture and policy review.
- Acceptance: detailed schemas/errors/security/examples/idempotency; frontend and QA peer review plus database consistency review required.
- Done criteria: review evidence recorded before implementation.
- Files changed: none. Status: BLOCKED (design gate).

## MG-005 Repository assessment and integration planning
- Owner: Lead AI Engineer / PM (/root).
- SRS REFS: sections 5, 9-10, 12-15; Appendix A.
- Exclusive files: docs/coordination/*; docs/architecture/*; docs/api/API_OUTLINE.md; docs/quality/*; docs/discovery/REPOSITORY_ASSESSMENT.md; docs/discovery/SRS_EXTRACT.txt.
- Deliverables: repository findings, draft ADRs and API outline, security/test strategy, review package and slice proposal.
- Dependencies: MG-001..003, user decisions before implementation.
- Acceptance: preserve business invariants; record peer review; no code/scaffolding/migrations/deployment; verify references and document links.
- Done criteria: Phase 1 package ready for user review with honest gate statuses.
- Risks: workspace read-only requires approved write command; no Git repository or application scaffold detected.
- Files changed: coordination records, repository assessment, ADR proposals, API outline and quality strategy; source extract and figures.
- Status: REVIEW.

## Integration checkpoint 2026-11-12

MG-001, MG-002, MG-003 and MG-005 proposals delivered and integrated. See PHASE_1_REVIEW.md for files/review evidence/tests/gates. MG-004 remains BLOCKED: full OpenAPI and frontend/QA review pending. REVIEW means ready for human review, never approved or implemented.

BA/database/UI peer reviews and database API-outline review recorded in PHASE_1_REVIEW.md. Source/count/ID/link checks by Lead. No code/packages/lockfiles/migrations/databases/deployment changed.

## Design readiness checkpoint 2026-11-12 (user-authorized prototype only)
Coordinator /root owns TASK_BOARD.md, DECISIONS.md, skill mapping, and agent configuration integration. No SRS, stack, API or storefront implementation approval is implied.

### MG-006 Skills discovery and validation
- Owner: DevOps agent; coordinator integrates configuration.
- SRS REFS: sections 10, 12-15; AGENTS.md delivery gates.
- Exclusive files: docs/operations/SKILLS_INVENTORY.md; docs/operations/PROTOTYPE_RUNBOOK.md. Coordinator: docs/coordination/SKILLS_TO_AGENT_MAPPING.md; .codex/agents/{ui_designer,frontend,qa_security,devops}.toml.
- Dependencies: installed skill directories, existing role definitions, MG-007..009.
- Acceptance tests: enumerate project/user/system/plugin skills, validate metadata and references, distinguish installed from session-discoverable; no unsolicited installations; reproducible local preview and teardown.
- Done criteria: inventory and mapping persisted, configuration parses, unresolved skill/tool limits explicit.
- Risks: filesystem writes require sandbox escalation; global skills are not project dependencies. STATUS: COMPLETE; lint/build/browser QA recorded in ../quality/HOMEPAGE_NEXTJS_QA.md.

### MG-007 Premium visual system and homepage prototype
- Owner: UI/UX agent.
- SRS REFS: FE-01..04; NFR-UX-01..04; NFR-A11Y-01..05; sections 10.5-10.6, 11.
- Exclusive files: docs/design/PREMIUM_DESIGN_SYSTEM.md; docs/design/COMPONENT_GUIDELINES.md; docs/design/homepage-prototype/**.
- Dependencies: mocgia-premium-design as shared authority; existing UX discovery; Q-01 remains open.
- Acceptance tests: Quiet Luxury/Japandi/editorial concept; Vietnamese typography; responsive >=320px; semantic keyboard interactions; deterministic reduced-motion; visible essential information; honest synthetic content; no commerce/backend integration.
- Done criteria: local-only browser-viewable homepage, token/component specs and QA corrections complete. STATUS: COMPLETE; lint/build/browser QA recorded in ../quality/HOMEPAGE_NEXTJS_QA.md.

### MG-008 Animation architecture and detailed screen specification
- Owner: Frontend agent; no application implementation.
- SRS REFS: FE-01..04; NFR-PERF; NFR-A11Y-01..05; NFR-UX-01..04 (verify precise source IDs).
- Exclusive files: docs/design/ANIMATION_SPECIFICATION.md; docs/architecture/ADR-006-MOTION-PROPOSAL.md.
- Dependencies: visual skill, current primary vendor docs, MG-007.
- Acceptance tests: explicit GSAP/Motion ownership and cleanup; optional Lenis; homepage/PLP/PDP/cart timings/triggers/states; budgets; keyboard/reduced-motion fallbacks; no installed animation packages or approved stack claim.
- Done criteria: implementable proposal with risks and approval gate. STATUS: COMPLETE; lint/build/browser QA recorded in ../quality/HOMEPAGE_NEXTJS_QA.md.

### MG-009 Independent real-browser prototype review
- Owner: QA agent.
- SRS REFS: FE-01; NFR-A11Y-01..05; NFR-UX-01..04; section 10 performance/browser requirements.
- Exclusive files: docs/quality/HOMEPAGE_PROTOTYPE_QA.md; docs/quality/prototype-evidence/**.
- Dependencies: MG-007 served prototype; MG-008 budgets; latest web-design-guidelines.
- Acceptance tests: actual desktop/mobile browser review with screenshots; navigation/menu/search; keyboard/focus; >=320px reflow; reduced-motion; console/network and measurable performance where supported. Clearly distinguish measured, inspected, deferred and unsupported checks.
- Done criteria: findings sent to UI/UX, fixes retested, remaining limits reported; no invented browser or accessibility passes. STATUS: WAITING FOR PROTOTYPE.

## Design readiness integration checkpoint 2026-11-13 (work started 2026-11-12)

- MG-006: CONFIGURED / REVIEW. Inventory reports 60 files (5 project). Four existing role definitions explicitly map skills; premium/frontend-design narrow repairs complete. All 8 TOML files parse; 5 project UTF-8/frontmatter-start/required-field checks pass. Full PyYAML validator not run (dependency unavailable); current host catalog refresh unverified. No installations/lockfile edits.
- MG-007: REVIEW. Token/typography/component proposals and standalone homepage prototype delivered; source fixes from QA/Frontend incorporated by UI owner. No actual-browser pass implied.
- MG-008: REVIEW. Four-screen animation specification and ADR-006 proposal delivered. UI/UX/QA/Frontend peer review recorded in DESIGN_READINESS_REVIEW.md. GSAP/Motion/Lenis not installed and no production stack approved.
- MG-009: BROWSER VALIDATION BLOCKED. Chrome discovery succeeded; app approval timed out, then Computer Use reported physical Escape/user stop. Automation stopped. QA source report delivered; desktop/mobile runtime tests and screenshots remain outstanding. Resume only after explicit user authorization following the stop.
- Integration owner: /root. See DESIGN_READINESS_REVIEW.md for deliverables, source evidence, limitations, dependencies and required report. Prototype is local-only. Full storefront not started; explicit user approval and applicable SRS/architecture/API/ERD gates remain outstanding.

## MG-010 Resumed homepage real-browser QA — 2026-11-13
- Owner: QA (/root/qa_browser); Frontend (/root/frontend_browser) supports preview and technical review. Coordinator owns shared records.
- SRS REFS: FE-01; NFR-A11Y-01..05; NFR-UX-03; NFR-PERF-08; NFR-COM-01.
- Exclusive files: QA owns docs/quality/HOMEPAGE_PROTOTYPE_QA.md and docs/coordination/screenshots/**; Frontend owns local preview process and technical observations; coordinator owns TASK_BOARD.md and DECISIONS.md.
- Dependencies: existing prototype; available agent-browser/browser; local loopback preview; user renewed browser authorization after earlier Escape stop.
- Acceptance: real desktop and mobile browser review, dated screenshots in requested folder, menu/search/keyboard and responsive checks where supported, clearly documented viewport, findings and limitations; no application implementation.
- Done criteria: browser evidence and independent QA report persisted; preview server stopped; decisions and remaining risks recorded. STATUS: COMPLETE WITH OPEN FINDINGS (see MG-010 checkpoint).

## MG-010 browser QA checkpoint — 2026-11-13
- Owner: QA; Frontend independently tested interactions and coordinated local preview. The user approved the design direction and animation specification, and authorized renewed browser review. Production stack, SRS and full Storefront implementation remain unapproved; user explicitly prohibited starting implementation without a further command.
- Browser evidence: agent-browser 0.42.0 with Chrome 157.0.8103.39, 1440x1000 desktop and 390x844 / 320x812 mobile emulated viewports. Seven PNG screenshots and desktop/mobile axe JSON evidence in screenshots/. Full page screenshots include seven rendered images.
- Frontend observed mobile menu opens, Escape closes and returns focus; search finds sofa and reports no results for xyz123; document width matches viewport at 320, 390 and 1440 CSS pixels. QA observed reduced-motion enabled disables image transform at 320px. These are scoped tests, not a full accessibility pass.
- Open defects: axe reports story text contrast 4.46:1 below 4.5:1 (two nodes, serious) and preview-note outside landmarks (best-practice, moderate) on both tested layouts. Screenshot review shows Vietnamese italic heading mark and spacing visibly misaligned; cause not yet established. Favicon request returned 404. Photo-background text contrast needs manual review.
- Untested: 200% zoom, physical mobile devices, other browser engines, assistive technologies and production performance/CWV. See ../quality/HOMEPAGE_PROTOTYPE_QA.md for full scope and evidence.
- Preview HTTP 200 for HTML/CSS/JS; Frontend stopped its own server and verified port 4173 has no listener. No prototype or Storefront application code changed. Status: BROWSER REVIEW COMPLETE WITH OPEN FINDINGS; full implementation remains blocked by explicit user direction.

## MG-011 Approved Homepage migration to Next.js — 2026-11-13
- Owner: Frontend (/root/inspect_frontend); coordinator owns dependency diagnosis, integration and shared documentation; UI designer (/root/ui_review) owns visual review; QA (/root/qa_app) owns build/lint/browser verification and quality report.
- SRS REFS: FE-01; NFR-UX-03; NFR-A11Y-01..05; NFR-PERF-01/-08; NFR-COM-01. SRS v1.0 remains pending approval.
- Owned files: Frontend owns frontend/src/app/** and frontend/src/components/** for Homepage only; QA owns docs/quality/HOMEPAGE_NEXTJS_QA.md and associated test evidence; coordinator owns shared coordination docs and frontend package/lock investigation. Existing frontend README/config/package/lockfile are preserved unless a necessary reviewed change is identified.
- Dependencies: approved Homepage prototype and animation specification; existing frontend/AGENTS.md and bundled Next.js docs; Next.js 16.4.6/React 19.3/TypeScript/Tailwind/ESLint and already-installed GSAP/@gsap/react/Motion.
- Acceptance: functional Next App Router Homepage reproduces approved design and sample interactions, accessible responsive mobile/desktop, native navigation and reduced-motion, visual-only animations that do not hide essential content, no backend/commerce/other pages; build, lint and actual browser checks reported honestly.
- Done: coordinator integration and UI/QA review with actual test evidence; local run instructions; preserve existing files and pre-existing package/lock edits. STATUS: COMPLETE; lint/build/browser QA recorded in ../quality/HOMEPAGE_NEXTJS_QA.md.

## MG-012 Storefront Catalog + Product Detail vertical slice - 2026-11-13
- Owner: Main agent (/root) integration; BA/Architect (/root/ba_contract) owns docs/api/CATALOG_PRODUCT_API_CONTRACT.md and docs/discovery/STOREFRONT_ACCEPTANCE_CRITERIA.md; UI Designer (/root/ui_catalog_pd) owns docs/design/CATALOG_PRODUCT_DETAIL_DESIGN.md and the design-only docs/design/CART_CHECKOUT_UI_PREPARATION.md; Database (/root/database_contract_review) owns docs/data/CATALOG_PRODUCT_SCHEMA_REVIEW.md; Backend (/root/backend_contract_review) owns docs/api/CATALOG_PRODUCT_API_REVIEW.md; Frontend (/root/frontend_slice) owns frontend/ only; QA (/root/qa_slice) owns docs/quality/CATALOG_PRODUCT_DETAIL_TEST_CASES.md. Coordinator integrates all peer findings.
- SRS REFS: FR-CAT-01..06/08/10/11, FR-SRH-01..07, FR-PDP-01..10, UC-02/03; Cart/Checkout design only: FR-CAR-01..07/09, FR-CHK-01..05/07..10/12, FE-04/05, UC-04/05; BR-CAT-01..04, BR-PRC-01, BR-INV-01; DR-01/02; FE-02/03; NFR-A11Y-01..05. SRS v1.0 remains pending approval.
- Scope: implement and verify Catalog + Product Detail only. UI Designer also prepares Cart/Checkout design documentation; no Cart/Checkout application implementation, full Checkout or payment integration in this increment. Typed mock data is explicitly illustrative and is not API/backend integration. No migrations before architecture/schema approval. Preserve approved Homepage design except minimal navigation required to reach Catalog.
- Exclusive files: BA, UI, Database, Backend, Frontend and QA paths listed above; coordinator owns TASK_BOARD.md and DECISIONS.md. Frontend may implement against the proposed, typed mock contract while Database/Backend reviews run; coordinator integrates findings. QA performs browser review after frontend handoff; coordinator owns build/lint integration.
- Acceptance: requirements-linked search/filter/sort and URL state, product selection/SKU option handling and media gallery behave accessibly at desktop/mobile; clear mock-data notice; no live inventory/price/cart promise; build, lint and actual browser checks are reported with evidence and limits.
- Dependencies: SRS (pending approval), existing approved design system/motion spec and Homepage; BA contract and UI design provided to Frontend; Database/Backend peer review in parallel; user has explicitly requested this bounded development phase. Stack/backend/production approval remains scoped to prior recorded decisions.
- Risks: unresolved business policies and pending SRS can change fields/behavior; illustrative prices/availability must not be mistaken for authoritative commerce data; backend/API contract and physical schema are not yet approved or implemented.
- STATUS: COMPLETE FOR THE REQUESTED MOCK UI SLICE, WITH OPEN INTEGRATION GATES. Frontend lint/build, fixture self-checks and scoped Chrome production-preview QA passed after fixes. API v0.2 and logical DB schema are proposals only; no backend endpoints, DDL or migrations. Cart/Checkout design handoff is documented only. Full SRS/commercial integration and production readiness are not claimed. See docs/quality/CATALOG_PRODUCT_DETAIL_TEST_CASES.md and the design/API/schema review files; stop for user review before a later milestone.

### MG-012 completion checkpoint - 2026-11-13
- Implemented `/catalog` and `/products/[slug]` with reusable typed mock fixtures, shareable query/SKU URLs, responsive filters/gallery, and explicit mock-data/unavailable-action copy. Homepage visuals were preserved; only navigation and product destinations now reach the new routes.
- Verification: final `npm run lint` PASS; final Next.js 16 production `npm run build` PASS; eight Node 22 fixture assertions PASS; production-preview `agent-browser`/Chrome 157 test cases and targeted post-fix retest are recorded in `../quality/CATALOG_PRODUCT_DETAIL_TEST_CASES.md`. Test scope is the mock UI, not live commerce acceptance.
- Evidence: nine browser PNG captures and two final axe JSON reports in `../quality/catalog-product-detail-evidence/`; homepage desktop/mobile comparison found matching main layout with a minor 12px mobile header-group offset and the inherited serif Vietnamese glyph issue.
- BA/API contract v0.2, acceptance criteria, Catalog/PDP design, Cart/Checkout design preparation, Backend contract review and Database logical schema review were delivered. SRS/API/business approvals remain open. Backend APIs, server-side validation implementation, DB DDL/migrations, real prices/inventory/cart/quotes and payment were not implemented.
- STATUS: COMPLETE FOR THIS REQUESTED FRONTEND MOCK VERTICAL SLICE; NO BLOCKER WITHIN EXECUTED UI TEST SCOPE. Dependencies and risks remain as documented. User review gate before API/backend/schema implementation or the next full commerce milestone.

## MG-013 Backend Architecture & Catalog API Foundation - 2026-11-13
- Owner: Main agent (/root) integration. BA/Architect (/root/mg013_architecture) owns docs/architecture/MG013_BACKEND_ARCHITECTURE.md, docs/api/CATALOG_PRODUCT_API_CONTRACT.md and docs/discovery/STOREFRONT_ACCEPTANCE_CRITERIA.md. Database (/root/mg013_schema) owns docs/data/MG013_CATALOG_SCHEMA_PROPOSAL.md; later migration work is a separate sequential handoff after coordinator review. Backend (/root/mg013_backend) owns backend/ foundation only until architecture/schema review; no concurrent edits to Flyway migrations or DB contract. Frontend (/root/mg013_frontend) owns frontend/ and is in inspect/wait state pending API/backend readiness. QA will be assigned to docs/quality and test evidence after implementation handoff. Coordinator alone owns TASK_BOARD.md / DECISIONS.md and integration.
- SRS REFS: sections 3-10; FR-CAT-01..11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, DR-01/02, UC-02/03, FE-02/03, NFR-PERF/SEC/COM/A11Y requirements relevant to this read-only catalog foundation. SRS v1.0 remains pending approval.
- Approved technology direction: user selected Java 21, Spring Boot 3, Spring Data JPA/Hibernate, Jakarta Validation, PostgreSQL, Flyway, OpenAPI/Swagger, JUnit 5 and Testcontainers for this phase. Architecture: REST modular monolith; database owns authoritative catalog, price and inventory. This does not approve SRS v1.0 or the open business policies.
- Scope: architecture/API/schema review; Spring Boot foundation; Catalog/PDP PostgreSQL migrations + demo seed after coordinator reviews the contract/schema; read-only Catalog/PDP endpoints; replace production frontend fixtures with typed API DTOs. Do not regress MG-012 Homepage: its editorial layout/copy stays, but its hard-coded product cards/prices/local search are replaced with the same API-backed product data/search link so no product fixture remains a production data source. No silent fixture fallback when API is down. Cart, Checkout, Payment, Order, authentication and Admin Portal are prohibited in this increment. Do not implement inventory reservation logic.
- Exclusive paths / phase gates: BA docs, Database proposal doc, Backend `backend/` foundation, Frontend `frontend/`; after reviews the Database agent receives sole migration-path ownership for the migration step, then Backend resumes entity/repository/service/controller work; Frontend integration (including Homepage Collection) starts only after API contract and endpoint shape review; QA owns quality report/evidence after stable integrated build. No overlapping lockfile/shared contract/schema/migration edits.
- Acceptance: proposed API changes include explicit changelog/disagreements; DB proposal contains requested entity set, unique constraints, publication/price/inventory invariants, indexes and transaction boundaries; app builds with env-based secrets only; Flyway applies against empty PostgreSQL; list/detail endpoints return DB-backed authoritative price and qualitative availability with consistent errors; typed frontend integration has loading/empty/error/invalid-SKU states and does no authoritative price/stock calculation; tests and OpenAPI/browser evidence are reported precisely.
- Dependencies: approved technology direction; MG-012 artifacts; BA contract + DB schema proposal before migrations; migrations before DB-backed endpoints; reviewed API + ready endpoints before Frontend integration; Java21/Maven/Docker/network availability in this environment. Current inspection found no `backend/` directory, Java runtime 24.0.2 (not 21), Maven CLI missing and Docker CLI present but its user config is permission-blocked in the sandbox.
- Risks/blockers: SRS pending approval; old MG-012 contract uses `/v1` paths and 200-with-null behavior for unavailable SKU, which conflicts with new `/api/v1` and error-response expectations and must be explicitly reviewed/versioned. Effective price overlap, taxonomy and inventory allocation/freshness policies need resolution. No API, DB, container or build result is claimed yet.
- Architecture/API v0.3 reviewed by coordinator and recorded in `DECISIONS.md`; schema is conditionally accepted with published package-dimension/weight checks and nullable unsourced policies. SRS v1.0 remains pending approval.
- Backend foundation exists in `backend/` (Spring Boot 3.5.16 / Java release 21, profiles, Flyway/JPA/validation/OpenAPI/error envelope, Maven wrapper and local PostgreSQL compose). Its scaffold verification previously passed 3 tests; it does not yet contain catalog migrations or endpoints. Host Java is 24.0.2, so execution on a Java 21 runtime is not yet verified.
- Frontend remains on typed MG-012 fixtures; no MG-013 API integration has started. It is gated on a running database-backed endpoint. QA has not yet run MG-013 integration/browser tests.
- NEXT OWNER: Database receives the sole Flyway migration path after final schema amendment; Backend resumes entities/read services/controllers after migration; Frontend integrates after endpoint contract smoke test; QA then owns the acceptance/evidence report.
- STATUS: IN PROGRESS - architecture/API gate reviewed; schema amendment, migration, database API, frontend integration and QA remain pending.

## MG-014 Authentication & Account Foundation - 2026-11-13
- Owner: Main agent integration. BA owns `docs/architecture/MG014_AUTH_ARCHITECTURE.md` and `docs/discovery/MG014_AUTH_ACCEPTANCE.md`; Database owns `docs/data/MG014_AUTH_SCHEMA.md` and auth Flyway migrations; Backend owns `backend/src/**`; Frontend owns `frontend/**`; QA owns `docs/quality/MG014_AUTH_QA.md` and evidence after handoff.
- Scope: registration, login, logout, refresh, current user, development password reset, profile update and address CRUD; Spring Security, short-lived JWT access tokens, revocable refresh tokens, BCrypt, PostgreSQL, Flyway and Jakarta Validation. No social login, Cart, Checkout, Payment, Orders or Admin implementation.
- Gates: architecture/schema -> Database migration -> Backend endpoints/tests -> Frontend integration -> QA/security/browser evidence. MG-013 remains incomplete. SRS v1.0 remains pending approval. STATUS: COMPLETE FOR USER REVIEW; see the MG-014 completion checkpoint below.
- QA/Security assignment: `/root/auth_qa` owns the MG-014 evidence report and is authorized to execute lint/build, backend tests, migration checks and browser checks after implementation handoff. Docker daemon availability is a known environment dependency; blocked checks must remain explicitly blocked rather than inferred.

### MG-014 completion checkpoint - 2026-11-13
- Implemented `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/account`, `/account/profile`, `/account/addresses` and `/account/orders` against the Spring Boot identity API. Added account navigation to the shared header and mobile menu.
- Backend: registration with email verification, login/logout/refresh, current user, development password reset, profile update and address CRUD; Spring Security stateless JWT access tokens (300s), rotating SHA-256-hashed refresh tokens with family revocation, BCrypt cost 12, CSRF double-submit, Origin checks, CORS allowlist, per-endpoint rate limits, progressive lockout and append-only audit events. Flyway V1 applied to PostgreSQL 17.11.
- Verification: `.\mvnw.cmd -q test` = 37 tests, 0 failures/errors/skips, including the env-guarded `AuthFlowIntegrationTest`; `npm run lint` PASS; `npm run build` PASS (Next.js 16.4.6, required auth/account routes present); browser integration passed for register, verify, login, invalid login, refresh-protected account access, profile update, address add/edit-default/delete, orders placeholder, logout, forgot/reset password, autofill and client validation; axe reports 0 violations on `/login`, `/account`, `/account/addresses`; 390×844 and reduced-motion checks pass.
- Evidence: `../quality/MG014_AUTH_QA.md`, `../architecture/MG014_AUTH_ARCHITECTURE.md`, `../discovery/MG014_AUTH_ACCEPTANCE.md`, `../design/MG014_AUTH_UI_DESIGN.md`, `../data/MG014_AUTH_SCHEMA.md`, and four `../coordination/screenshots/mg014-*.png` captures.
- Blocked/deferred: Docker/Testcontainers is unavailable, so the container DB path is BLOCKED; production email/SMTP delivery is not implemented; cross-browser, real-device, 200% zoom, screen-reader and load tests were not run; human visual review of screenshots is still required.
- SRS gaps carried forward: phone signup/verification (FR-IDN-01), logout-all and session/device management (FR-IDN-02/06), admin MFA and RBAC management (FR-IDN-07/11), consent (FR-IDN-08/09), account closure/export (FR-IDN-10), production reset delivery (FR-IDN-03), process-local rate limiting (FR-IDN-04). BCrypt remains a recorded variance from NFR-SEC-03.
- NEXT OWNER: User review. Do not start Cart or Checkout. MG-013 remains incomplete; a future catalog migration must use V2 or later. STATUS: COMPLETE FOR USER REVIEW WITH THE ABOVE GAPS; STOPPING.

## MG-014B blocker resolution - 2026-11-17
- Owner: Codex / Integration Lead. `COORDINATION_MODE = FILE_FALLBACK` because the Coordination Hub returns `Transport closed`; no Hub locks or acknowledgements are claimed.
- B01 resolved: canonical authenticated `GET /api/v1/auth/me` added; `/api/v1/account/me` retained as compatibility alias; frontend account shell updated.
- B02 resolved: default `local` profile removed; token exposure requires explicit `local` plus `auth.dev-token-exposure=true`; default and prod set false.
- B03 open: configured PostgreSQL at `localhost:55432` refused connection; direct Maven ran 37 tests with 2 integration errors; no H2 substitute.
- B04 blocked by tooling: browser access host unavailable; historical Antigravity evidence remains historical.
- B05 open tooling: Hub transport unavailable; file fallback is recorded in `BLOCKERS.md` and `INTEGRATION_NOTES.md`.
- DEC-039 remains `PROPOSED_FOR_APPROVAL`: allow Guest Checkout; no checkout implementation started.
- Targeted regression tests: direct Maven PASS, 40 passed and 2 PostgreSQL integration tests skipped when the DB is absent. Full DB-backed run remains blocked by connection refusal; Maven wrapper remains broken in this PowerShell environment. Frontend lint/build PASS.
- Status: BLOCKED pending PostgreSQL integration and browser evidence.
- DEC-039 is now APPROVED by the Product Owner: Guest Checkout allowed; account creation optional. No checkout implementation started.
- MG-014C environment check: Docker CLI/Compose installed but Docker daemon stopped/unavailable; `psql` not installed; compose service is `postgres` on port 5432 and requires `DB_PASSWORD`. B03 remains OPEN. B04 is BLOCKED_BY_EXTERNAL_TOOLING. B05 is TOOLING_DEBT with FILE_FALLBACK active.

## MG-015 Cart & Server-side Pricing Revalidation - 2026-11-17
- Lead / Orchestrator: Antigravity (Review Lead / Product, UX & Quality Orchestrator). Implementation Owner: Codex (Integration Lead).
- SRS REFS: FR-CAR-01..10, BR-CAR-01, BR-PRC-01..02, BR-INV-01..04, FE-04, UC-04, NFR-SEC-01..16, NFR-A11Y-01..05.
- Core Invariants:
  1. Cart does NOT lock price (`BR-CAR-01`, `BR-PRC-01`).
  2. Cart does NOT reserve stock (`BR-INV-01`, `BR-INV-02`).
  3. Server pricing and availability are strictly authoritative (`FR-CAR-02`).
  4. Guest Checkout remains APPROVED (`DEC-039`).
- Owned Deliverables (Antigravity):
  - Architecture & Requirements: `docs/architecture/MG015_CART_REQUIREMENTS.md`
  - UI / UX Design Specification: `docs/design/MG015_CART_UI_DESIGN.md`
  - Acceptance Criteria: `docs/discovery/MG015_CART_ACCEPTANCE.md`
  - QA Test Plan & Security Review: `docs/quality/MG015_CART_QA.md`
  - Coordination Records: `docs/coordination/TASK_BOARD.md` & `DECISIONS.md`
- Implementation Scope (Codex):
  - Database: `V4` Flyway migration for `cart` and `cart_item` tables (preserving `V1` auth and `V2` catalog foundations). Catalog authority prerequisite (`DEC-MG015-001`) is now RESOLVED.
  - Backend: `CartController`, `CartService`, `CartStore`, repricing engine, CSRF enforcement, guest-to-user merge.
  - Frontend: Next.js `/cart` route, responsive layout (1440px / 390px / 320px), interactive steppers, price-change & out-of-stock notices, 0 Axe violations.
- Gates & Stop Condition: Complete specification & review handoff delivered. STOPPING AFTER HANDOFF. Checkout implementation is STRICTLY PROHIBITED in this milestone.
- Status: SPECIFICATION & DESIGN REVIEW COMPLETE (READY FOR CODEX IMPLEMENTATION — PREREQUISITES RESOLVED).

## MG-013B Catalog, Pricing & Inventory Backend Review - 2026-11-17
- Owner: Antigravity (Review Lead / Product, UX & Quality Orchestrator). Implementation Owner: Codex (Integration Lead).
- SRS REFS: FR-CAT-01..11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, FE-02/03.
- Scope: Review Product vs SKU boundaries, price effective-date rules, inventory ATP rules, Catalog/PDP API contract v0.3, UI/UX state coverage, and QA verification matrix. Zero production code modified.
- Owned Deliverables (Antigravity):
  - BA / Architecture: `docs/discovery/MG013B_BA_REVIEW.md`
  - UI / UX State Review: `docs/design/MG013B_CATALOG_PDP_STATE_REVIEW.md`
  - QA Verification Plan: `docs/quality/MG013B_VERIFICATION_PLAN.md`
  - Blocker Ledger: `docs/coordination/BLOCKERS.md`
- Key Review Findings:
  1. Product is the merchandising aggregate; SKU is the saleable unit. SKU code is globally unique (`BR-CAT-02`); option tuple is unique per Product (`BR-CAT-03`); package dimensions/weight are mandatory (`FR-CAT-04`).
  2. Effective price is a half-open interval `[from, to)`, immutable, channel-specific, with zero temporal overlap (`BR-PRC-01`).
  3. ATP is `on_hand - reserved - blocked >= 0` (`BR-INV-01`). Public storefront APIs expose qualitative availability only (`in_stock`, `low_stock`, `made_to_order`, `out_of_stock`, `unavailable`); raw stock balances are strictly hidden (`FR-PDP-03`).
  4. UI/UX: Existing Catalog/PDP design verified; fully supports all 5 backend-driven states (price unavailable, out of stock, unavailable SKU, no result, API error). No visual redesign required. 4 technical gaps identified for API integration.
  5. QA / Security: 12-pillar verification plan established (VER-01..VER-12). All execution is currently BLOCKED pending backend foundation.
- Blockers & Gates:
  - `MG013B-B01 (CRITICAL BLOCKER)`: Backend packages `catalog`, `pricing`, `inventory` contain only `package-info.java`. No entity, repository, service, controller, or DDL exists.
  - `MG013B-B02 (CRITICAL BLOCKER)`: Flyway catalog migration `V2` is missing.
  - `MG013B-B03 (HIGH)`: Frontend routes still import hardcoded fixtures in `catalog.ts`.
  - Gate: Cart (MG-015) implementation is BLOCKED until Codex delivers this catalog backend authority (`DEC-MG015-001`). Do NOT start Cart.
- Status: REVIEW HANDOFF COMPLETE (BLOCKED PENDING CODEX RUNTIME FOUNDATION).

## MG-015 implementation verification - 2026-11-17
- Owner: Codex Integration Lead; reviewers: Antigravity QA/Security and UI/UX.
- Files: V4 cart migration; `backend/src/main/java/com/mocgia/commerce/cart/**`; `backend/src/test/java/com/mocgia/commerce/cart/**`; `frontend/src/app/cart/**`; `frontend/src/components/cart/**`; typed cart/account API clients; `docs/api/CART_API_CONTRACT.md`.
- Acceptance: guest and authenticated cart CRUD; opaque hashed guest identity; deterministic idempotent merge; server repricing and qualitative availability; no inventory reservation; client price fields rejected; responsive `/cart` with loading/error/empty/price-change states.
- Tests: PostgreSQL 17.12 direct Maven suite 68/68 PASS (0 failures/errors/skips); frontend lint PASS; frontend build PASS; live API smoke PASS for CSRF, guest GET/add, price tampering rejection and anonymous protection.
- Browser: BLOCKED_BY_EXTERNAL_TOOLING; no browser PASS claimed. Coordination mode: FILE_FALLBACK because Hub returns `Transport closed`.
- Status: IMPLEMENTATION COMPLETE; pending user review. Checkout, payment, orders and reservation remain out of scope.

## DEMO-1201-A Checkout Order Payment - 2026-12-01
- Owner: Codex Integration Lead. Subtask owners: database/reservation, backend checkout/order/payment, frontend checkout/payment/order presentation, and DevOps/QA runtime evidence. Antigravity owns independent diagrams and browser QA under DEMO-1201-B.
- SRS refs: UC-04/05; FR-CHK-01..05/07..10; FR-PAY-01..06; FR-ORD-01; BR-INV-01..03, BR-CHK-01..02, BR-PAY-01..03, BR-ORD-01..02.
- Files and dependencies: contract `docs/api/DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md`; bounded ERD `docs/data/DEMO_CHECKOUT_ORDER_PAYMENT_ERD.md`; forward migration after V4; Cart API remains the source for active guest/auth cart. Depends on RECOVERY-004A/004B baseline `75bda456`.
- Classroom-demo assumptions, explicitly not SRS approval: synthetic in-stock SKU, VND, fixed labelled 50,000 VND demo delivery fee, 15-minute reservation, COD and QA/demo-profile-only simulator. Guest checkout is approved by current Q-02 record; contradictory historic metadata was reconciled against its resolved entry.
- Acceptance: server-authoritative quote/order total, atomic order/snapshot/reservation, idempotent order and verified simulator event, nonnegative ATP, guest-token ownership, authenticated history, frontend no-double-submit, regression/runtime/browser evidence. No real money/provider/card data, production deployment, refund/fulfillment/admin scope, or SRS sign-off claim.
- Status: IN PROGRESS.
