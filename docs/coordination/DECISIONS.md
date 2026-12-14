# Decision log
Updated 2026-11-12. Owner Lead / integration owner. SRS v1.0 PENDING APPROVAL. No accepted decision or sign-off recorded.
This log is durable authority for proposal status; messages are notifications. Source: ../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx.

## Technical proposals
- ADR-001 stack: Next.js storefront/admin, NestJS modular backend, PostgreSQL recommended; ASP.NET Core/Spring alternatives and team-capability deferral considered. Owner Lead; approver User/PO with technical/security review; status PROPOSED; due before implementation. Options/reasons/impacts in ../architecture/ADR_PROPOSALS.md. No approved package versions/ORM/hosting.
- ADR-002 providers: preserve existing decision ID. PSP/logistics/address/messaging/storage/invoice vendors remain OPEN. Adapter/simulator proposal only. Owner Finance/Tech/Ops; approvers relevant business authority/User; due before integration. Cost, residency, signatures/refunds and UAT affected.
- ADR-003 modular boundaries and atomic transactions: shared DB modular monolith, outbox/inbox/idempotent workers, local transaction interfaces; no authoritative Redis locks for inventory. Owner Lead/database; approver User/technical reviewers; PROPOSED before architecture gate.
- ADR-004 jobs/search/media: durable outbox workers; broker/cache/search technology after benchmark and operations/vendor review; private scan/quarantine media/CDN. Owner Lead/DevOps; approver User/Tech/Security; PROPOSED before scaffolding.
- ADR-005 exact API money/independent statuses: decimal string+currency proposed, six dimensions and server allowed_actions. Owner Lead/Finance/database; approver User/Finance/API reviewers; PROPOSED before contract baseline.

## Additional policy/design questions
- DEC-031 reservation TTL, precise expiry boundary, late verified payment after release, COD allocation duration and payment retry/new-order policy. Options re-reserve only if available/manual review/refund under approved policy. Proposed conservative handling: retain financial truth, block fulfillment until safely resolved. Owner PO/Ops/Finance; due before checkout/payment design; OPEN. Impacts API/UX/stock/reconciliation.
- DEC-032 MTO future-supply commitment and capacity; stock/transfer/MTO promises must not fabricate on-hand. Owner PO/Ops/Catalog; due inventory/OMS baseline; OPEN. Options supply commitments or controlled quote workflow subject to Must scope decision.
- DEC-033 manual quote record: pre-order case versus uncommitted order versus linked records. No final charge while total unknown in every option. Owner BA/PO/Ops/Finance; due checkout contract/UX baseline; OPEN.
- DEC-034 pending refund budget and pending return claims: proposal to reserve in-flight/unknown refunds and open return entitlements atomically, release by definite outcome/policy. Owner Finance/Business/database; due after-sales/payment schema; PROPOSED. Prevents races, not an approved SRS formula.
- DEC-035 SRS gaps GAP-01..12: source filename/illustrative IDs/cross-reference, priority conflicts, privacy/SEO minima, split/backorder scope and diagram/prose discrepancies. Owner BA/PO with affected domain; due affected baseline; OPEN. See ../discovery/BA_REVIEW.md. Never silently rewrite priority.
- DEC-036 first slice: authenticated synthetic stock SKU, one fixture warehouse/zone, quote/order/reservation, signed payment simulator and authorized customer/admin timeline. Owner Lead/BA; approver User/PO; due build planning; PROPOSED. Fixture bounds are not production scope cuts.
- DEC-037 password KDF selection: BCrypt cost 12 approved for MG-014 customer auth foundation; variance from pending-SRS NFR-SEC-03 memory-hard preference (Argon2id) recorded. Re-evaluate Argon2id before production hardening. Owner Security/Lead; status APPROVED FOR FOUNDATION; due before production hardening.
- DEC-038 transactional messaging provider: AWS SES vs SendGrid vs VNPT/Twilio for verification links, reset tokens and OTP. Local profile exposes dev tokens; production requires real provider. Owner Tech/Ops/Finance; status OPEN; due before staging/production deployment.
- DEC-039 guest checkout vs mandatory account (linked to Q-02): determine whether checkout allows guest or mandates registered customer account. Owner PO/BA; status OPEN; due before checkout design.
- DEC-040 versioned consent & privacy preferences (FR-IDN-08/09): structured consent records for terms, privacy and marketing channels. Owner Legal/PO; status PROPOSED; due before commercial release.
- DEC-041 session/device management (FR-IDN-06): single-session refresh family rotation implemented; active session listing and remote device revocation deferred to Phase 2. Owner BA/Tech; status DEFERRED TO PHASE 2.

## Decision record convention
Each proposal has context/source, options, recommendation, rationale/impact, owner/approver, status and milestone due. Concrete calendar dates and review dates remain unassigned pending PO schedule; PM must schedule them at review. Approval date/evidence: none. No assumption becomes approved by timeout or peer review.
Below are complete source A/Q inventories. Source milestone is retained; OPEN records require explicit disposition, actual approval evidence and revision history. Suggested assumption owner roles are proposals, not source sign-offs.


## Source baseline assumptions

### A-01 - OPEN, unapproved baseline assumption

- Source assumption: Doanh nghiệp tự bán hàng, không phải marketplace nhiều nhà bán.
- Change impact: Marketplace cần onboarding nhà bán, commission, payout và tranh chấp đa bên.
- Proposed owner: Sponsor/PO. Approver relevant business authority/PO; none recorded. Due before release packaging, earlier at affected design gate.

### A-02 - OPEN, unapproved baseline assumption

- Source assumption: Thị trường chính là Việt Nam, tiền tệ VND, ngôn ngữ tiếng Việt.
- Change impact: Đa quốc gia cần thuế, tiền tệ, địa chỉ và localization mở rộng.
- Proposed owner: PO/Business. Approver relevant business authority/PO; none recorded. Due before release packaging, earlier at affected design gate.

### A-03 - OPEN, unapproved baseline assumption

- Source assumption: Có cả hàng sẵn kho và hàng đặt làm theo SKU chuẩn; chưa hỗ trợ thiết kế hoàn toàn tùy biến.
- Change impact: Hàng bespoke cần báo giá, bản vẽ duyệt, đặt cọc và quản lý sản xuất sâu hơn.
- Proposed owner: Catalog/Ops/PO. Approver relevant business authority/PO; none recorded. Due before release packaging, earlier at affected design gate.

### A-04 - OPEN, unapproved baseline assumption

- Source assumption: Giao lắp có vùng phục vụ, bảng phí và lịch năng lực cấu hình được.
- Change impact: Nếu bên thứ ba không có API, phải có quy trình nhập tay và SLA riêng.
- Proposed owner: Ops. Approver relevant business authority/PO; none recorded. Due before release packaging, earlier at affected design gate.

### A-05 - OPEN, unapproved baseline assumption

- Source assumption: Cổng thanh toán xử lý dữ liệu thẻ; hệ thống không lưu PAN/CVV.
- Change impact: Nếu tự xử lý thẻ, phạm vi PCI DSS và rủi ro tăng đáng kể.
- Proposed owner: Finance/Tech/Security. Approver relevant business authority/PO; none recorded. Due before release packaging, earlier at affected design gate.

### A-06 - OPEN, unapproved baseline assumption

- Source assumption: Chính sách đổi trả đề xuất là cấu hình được, không hard-code số ngày.
- Change impact: Business và pháp chế phải duyệt chính sách trước UAT.
- Proposed owner: Business/Legal. Approver relevant business authority/PO; none recorded. Due before release packaging, earlier at affected design gate.

## Source open question register

### Q-01 - OPEN

- Question: Tên thương hiệu, pháp nhân, thông tin công khai và miền chính thức?
- Source owner: Sponsor/Legal.
- Source due milestone: Trước content build.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-02 - RESOLVED (APPROVED)

- Question: Cho phép guest checkout hay bắt buộc tài khoản?
- Source owner: PO.
- Source due milestone: Trước UX checkout.
- Resolution: Guest Checkout is APPROVED per DEC-039. Shoppers may complete checkout as a guest without creating an account; authenticated customers receive saved addresses, default selection, and persistent order history. Approved by: Product Owner (2026-11-17).
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-03 - OPEN

- Question: Nguồn dữ liệu địa giới/địa chỉ và cách cập nhật thay đổi hành chính?
- Source owner: Tech/Ops.
- Source due milestone: Trước integration.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-04 - OPEN

- Question: Kho, vùng phục vụ và rule phân bổ nào dùng ở MVP?
- Source owner: Warehouse/Ops.
- Source due milestone: Trước inventory design.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-05 - OPEN

- Question: Công thức phí theo thể tích, tầng, thang máy, lắp đặt và phụ phí?
- Source owner: Ops/Finance.
- Source due milestone: Trước quote engine.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-06 - OPEN

- Question: Đối tác vận chuyển/lắp đặt nào có API, sandbox và SLA?
- Source owner: Procurement/Ops.
- Source due milestone: Trước sprint fulfillment.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-07 - OPEN

- Question: SKU nào là hàng sẵn, chuyển kho, đặt làm; lead time lấy từ đâu?
- Source owner: Catalog/Ops.
- Source due milestone: Trước catalog migration.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-08 - OPEN

- Question: Có cho backorder, split shipment và partial delivery không?
- Source owner: PO/Ops.
- Source due milestone: Trước OMS.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-09 - OPEN

- Question: PSP, phương thức, phí, refund và settlement format?
- Source owner: Finance/Tech.
- Source due milestone: Trước payment sprint.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-10 - OPEN

- Question: Giới hạn COD theo giá trị, địa bàn, SKU và lịch sử khách?
- Source owner: Finance/Risk.
- Source due milestone: Trước checkout.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-11 - OPEN

- Question: Giá hiển thị đã gồm VAT chưa và dữ liệu hóa đơn cần trường nào?
- Source owner: Finance/Legal.
- Source due milestone: Trước pricing.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-12 - OPEN

- Question: Policy price change trong cart và sau đặt hàng?
- Source owner: Business.
- Source due milestone: Trước cart.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-13 - OPEN

- Question: Quy tắc stacking, quota, hoàn quota khi hủy/return?
- Source owner: Marketing/Finance.
- Source due milestone: Trước promo.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-14 - OPEN

- Question: Cửa sổ hủy, đổi trả theo loại hàng và trường hợp hàng đặt làm?
- Source owner: Business/Legal.
- Source due milestone: Trước after-sales.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-15 - OPEN

- Question: Ai chịu phí thu hồi/giao lại theo reason; refund phí giao/lắp thế nào?
- Source owner: Business/Finance.
- Source due milestone: Trước after-sales.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-16 - OPEN

- Question: Ngưỡng maker-checker cho price, inventory adjustment, refund và role?
- Source owner: Risk/Finance.
- Source due milestone: Trước admin build.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-17 - OPEN

- Question: Chính sách review moderation và phản hồi thương hiệu?
- Source owner: Marketing/Legal.
- Source due milestone: Trước review.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-18 - OPEN

- Question: Dữ liệu sản phẩm hiện có ở đâu, chất lượng và số lượng SKU?
- Source owner: Catalog/Data.
- Source due milestone: Discovery.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-19 - OPEN

- Question: Mục tiêu tải, số phiên/ngày, peak campaign và tăng trưởng 12 tháng?
- Source owner: PO/Tech.
- Source due milestone: Capacity planning.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-20 - OPEN

- Question: SLO/RTO/RPO và giờ hỗ trợ thực tế?
- Source owner: Sponsor/Ops.
- Source due milestone: Architecture gate.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-21 - OPEN

- Question: Kênh thông báo nào bắt buộc và provider nào?
- Source owner: CS/Ops.
- Source due milestone: Trước notification.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-22 - OPEN

- Question: Retention cụ thể cho đơn, log, media case, analytics và consent?
- Source owner: Legal/Security.
- Source due milestone: Privacy gate.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-23 - OPEN

- Question: Có chuyển dữ liệu xuyên biên giới hoặc dùng SaaS ngoài Việt Nam không?
- Source owner: Legal/Security.
- Source due milestone: Vendor review.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-24 - OPEN

- Question: Cơ chế thông báo website và đầu mối chịu trách nhiệm hồ sơ?
- Source owner: Legal/Business.
- Source due milestone: Trước go-live.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-25 - OPEN

- Question: KPI baseline hiện tại và target sau 3/6 tháng?
- Source owner: Sponsor/PO.
- Source due milestone: Discovery close.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-26 - OPEN

- Question: Analytics consent, tag list và ownership event schema?
- Source owner: Marketing/Data.
- Source due milestone: Trước instrumentation.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-27 - OPEN

- Question: SSO/MFA và quy trình joiner-mover-leaver cho nhân viên?
- Source owner: IT/Security.
- Source due milestone: Trước admin auth.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-28 - OPEN

- Question: Quy trình support escalation và ngôn ngữ trạng thái khách hàng?
- Source owner: CS/BA.
- Source due milestone: Trước UAT.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-29 - OPEN

- Question: Chiến lược rollout: toàn bộ, theo tỉnh, theo traffic hay theo nhóm khách?
- Source owner: PO/Ops.
- Source due milestone: Release planning.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.

### Q-30 - OPEN

- Question: Tiêu chí MVP cắt scope nếu thời gian/ngân sách thay đổi?
- Source owner: Sponsor/PO.
- Source due milestone: Trước build.
- Decision/selected option: none. Approver relevant business authority/PO; approval date/evidence none. Options/impact analysis required before disposition.


## Design readiness checkpoint — user-requested 2026-11-12

- DEC-037 Storefront visual authority: user explicitly requested mocgia-premium-design and Quiet Luxury/Japandi/Contemporary Editorial aesthetics. This direction is the working brief for MG-007; premium tokens, components, typography and prototype remain PROPOSED / awaiting review. Q-01 formal brand/legal identity is still OPEN. Owner UI/UX; coordinator integrates; user approves concrete design package.
- DEC-038 isolated homepage prototype: user explicitly authorized a homepage visual prototype and actual-browser/mobile QA before complete storefront work. Buildless HTML/CSS/JS under docs/design/homepage-prototype is a bounded design exploration, not selection of the production stack or approval of SRS/ADR-001/API/ERD gates. Local-only; no hosting, APIs, checkout, orders or payments. Owner UI/UX; QA independent. Approval for full storefront: NONE.
- ADR-006 motion architecture: PROPOSED in ../architecture/ADR-006-MOTION-PROPOSAL.md. Native scrolling baseline; CSS simple transitions; GSAP optional nonessential editorial imagery; Motion stateful controls contingent on approved React stack. Property ownership and lifecycle cleanup mandatory. Lenis off by default and deferred to separate value/accessibility/performance evidence. No dependency or package version selected/installed. Owner Frontend; reviewers UI/UX, QA, DevOps, Lead; user approval outstanding.
- DEC-039 skills configuration: configured four existing role definitions with explicit project skill paths, retained model/concurrency settings and resolved conflicting shared-record logging instructions. Narrow skill-creator-guided repair removed premium skill leading blank line, restored UTF-8 brand text and completed truncated frontend-design sentence. Skill mapping: SKILLS_TO_AGENT_MAPPING.md. Existing-session catalog refresh is not verified. No new skill installations or skills-lock.json changes. Owner coordinator; validation: all eight TOML files parse, five project skills frontmatter start/name/UTF-8 checks pass.
- DEC-040 proposed animation/performance/accessibility targets: per-screen specification in ../design/ANIMATION_SPECIFICATION.md; 160/240/480 ms motion tokens, no essential-content entrance gates, reduced-motion/native fallback, keyboard/focus semantics. SRS NFR-PERF-01 mobile PLP/PDP LCP p75 <=2.5 s is a requirement; additional transfer/frame/CWV budgets are proposals and not measured results. Owner Frontend/QA/DevOps. Production measurement evidence remains pending.

These entries record task authorization, configuration and proposals separately. No SRS sign-off, implementation-stack approval, release approval or full Storefront implementation approval is inferred.

- DEC-041 actual-browser QA interruption: native Computer Use reported an app-approval timeout and then physical Escape/user stop. QA stopped automation; no alternate browser route used after that stop. Real desktop/mobile prototype validation and screenshots remain BLOCKED, despite completed source review and local HTTP checks. User must explicitly authorize resuming Computer Use before retry; no full-storefront implementation approval requested or inferred from this incomplete QA. Owner QA/Lead. Detailed report: ../quality/HOMEPAGE_PROTOTYPE_QA.md; review package: DESIGN_READINESS_REVIEW.md.

## User direction 2026-11-13 — design/motion approved, resumed prototype QA
- User explicitly approved the design direction and animation specifications, and instructed QA and Frontend to resume agent-browser QA on the homepage prototype at desktop and mobile sizes with screenshots in docs/coordination/screenshots/. This supersedes the prior Computer Use stop for this newly authorized QA work.
- Scope of approval: visual design direction and animation specification only; approval does not select the production stack, approve the SRS, close API/ERD gates, or approve implementation.
- User explicitly prohibited starting storefront implementation until a further approval command. Browser review and necessary evidence/reporting are authorized. Owner: coordinator; QA and Frontend assigned MG-010. Status: QA IN PROGRESS.

- DEC-042 MG-010 browser QA completed 2026-11-13 with agent-browser/Chrome. User approval applies to design direction and animation specification. QA findings and screenshot evidence are recorded in TASK_BOARD.md and ../quality/HOMEPAGE_PROTOTYPE_QA.md; contrast, heading typography, landmark and favicon issues remain open for a later explicitly authorized correction. This QA result is not production readiness, SRS approval, stack approval or permission to implement the Storefront. Owner QA/Frontend; status REVIEW WITH OPEN FINDINGS.

## Homepage implementation authorization and npm finding — 2026-11-13
- The user explicitly approved implementing the approved Homepage prototype in frontend/ with Next.js, TypeScript, Tailwind CSS, ESLint, App Router, GSAP, @gsap/react and Motion. This approves the requested frontend stack and Homepage implementation only; it does not approve the SRS, backend technology, full storefront, commerce behavior, production deployment or unrelated phase gates.
- npm diagnosis: the repository root has no package manifest, while an existing C:\package.json causes npm local prefix resolution from the repository root to select C:\. This is consistent with a previous mkdir C:\ EPERM; the exact previous command/log was not available to prove causality. Running npm from frontend/ resolves local prefix to frontend/. Existing user/global cache and prefix point inside the user profile. No Administrator rights or global configuration changes were used.
- frontend/ already contains a Next.js 16.4.6 scaffold and a nested Git repository. Before this task package.json and package-lock.json were already modified; npm ls confirms GSAP 3.15.1, @gsap/react 2.1.2 and Motion 14.13.0 are installed. Preserve those existing changes and avoid redundant installs or overwrites. Owner: coordinator. Status: HOMEPAGE IMPLEMENTATION IN PROGRESS.

- MG-011 completion 2026-11-13: approved Homepage migrated to existing Next.js App Router in frontend/. Existing GSAP/@gsap/react/Motion dependency changes were preserved and verified installed; no backend touched. ESLint/build and scoped Chrome/axe checks pass as detailed in ../quality/HOMEPAGE_NEXTJS_QA.md. Remaining known risks: Vietnamese italic heading mark rendering, manual image-overlay contrast, external sample asset licensing and untested browsers/physical mobile. Status COMPLETE WITH DOCUMENTED FINDINGS. Scope approval remains Homepage only.

- MG-012 authorization recorded 2026-11-13: user explicitly requested the Storefront Commerce Development phase and instructed the team to complete and verify Catalog + Product Detail first. This authorizes that bounded vertical slice. It does not constitute SRS v1.0 approval, backend technology/production-stack approval, API/schema sign-off, or approval to implement full Cart, Checkout or payment integration. Current plan uses explicitly labelled typed mock data until API readiness; BA contract and UI design must be reviewed before frontend coding. Database migrations and production backend work remain behind architecture/contract review. Checkout/payment is out of scope for this increment. Owner: coordinator. Status: AUTHORIZED BOUNDED SCOPE; design/contract/frontend QA in progress.

- MG-012 integration review 2026-11-13: BA delivered proposed Catalog/Product contract v0.2.0 and SRS-linked acceptance criteria; UI delivered Catalog/PDP design; Database proposed Product/SKU/Category/Price/Inventory constraints; Backend reviewed public read/error/filter/SKU semantics. Coordinator integrated review findings into the proposed contract (stable material/color taxonomy IDs, null-price/range/sort behavior, valid beyond-last pagination, numeric applied-filter state, duplicate SKU query handling and SRS snake_case error fields). Frontend may implement the bounded mock UI against this proposal; it is not an approved live API contract or server implementation. DB's identified BR-PRC-01 currency/overlap mismatch with the broader existing data proposal remains a schema review item. No backend code, DDL, migrations, or checkout/payment work is authorized by this record. Status: PEER-REVIEWED PROPOSAL; Frontend implementation and QA pending.

- MG-012 completion 2026-11-13: Catalog + Product Detail frontend mock slice is complete for user review. Final lint/build, eight fixture assertions and scoped Chrome desktop/mobile QA passed after two fixes (Next.js 16 route build behavior, named accessibility groups, and malformed-SKU query recovery). Final axe retest reports 0 violations at tested PDP desktop/mobile viewports, with one incomplete decorative-glyph contrast result per viewport. QA evidence/report: `../quality/CATALOG_PRODUCT_DETAIL_TEST_CASES.md` and `../quality/catalog-product-detail-evidence/`. Homepage design remains visually intact aside from minimal links to the new pages. Cart/Checkout UI preparation is documentation only. API v0.2, acceptance/design documents and logical schema are proposals; the live API/backend/validation, stack approval, SRS sign-off, schema approval/migrations, authoritative pricing/ATP/quote and payment integration remain open. Coordinator-owned production preview was stopped after QA. Status: COMPLETE FOR MOCK UI SLICE; STOPPING FOR USER REVIEW.

## MG-013 Architecture and implementation authorization - 2026-11-13
- The user explicitly approved the MG-013 technology direction for this phase: Java 21, Spring Boot 3, Spring Data JPA/Hibernate, Jakarta Validation, PostgreSQL, Flyway, OpenAPI/Swagger, JUnit 5 and Testcontainers, in a REST modular monolith. The relational database is authoritative for Catalog/Product/SKU, effective prices and inventory availability. This authorization supersedes the earlier backend-stack proposal status only within MG-013; it does not approve SRS v1.0 or resolve outstanding commercial policies.
- Authorized scope: review and version the API/schema proposals; build backend foundation; after coordinator review of architecture/API and schema, add Catalog/PDP migrations and dev/demo seed data; implement read-only list/detail APIs and validation; then integrate Next.js Catalog/PDP plus Homepage Collection using API DTOs. No Cart, Checkout, Payment, Order, Authentication or Admin implementation; no reservation logic.
- Existing MG-012 contract is a proposal, not a signed contract. Proposed explicit changes for review: API prefix `/api/v1`, uniform error envelope for malformed filters/slugs and unpublished products, clarify valid-but-unknown SKU and no-current-price as recoverable data states unless the SRS requires otherwise, and document pagination snapshot behavior. Any chosen difference from v0.2 must have a changelog in the contract and a rationale here; Frontend must not integrate until Coordinator confirms the revised contract.
- MG-012 Homepage hero/story remains editorial. To satisfy “fixtures are no longer the production data source,” Homepage Collection cards/prices/search also migrate to the backend list API without layout redesign. Dev/demo seed results are visibly labeled using server metadata; production API errors never fall back to fixture data. No frontend component computes authoritative price or inventory.
- Environment inspection: no existing `backend/` app; only Java 24.0.2 is on PATH, Maven CLI is unavailable, Docker CLI is installed but reading the Docker user config is denied in the default sandbox. Keep Java release 21 in project configuration and report the actual host runtime; do not install tools globally or use Administrator. Wrapper/dependency/container commands require normal sandbox approval/escalation when blocked.
- Database design is a required review gate before any Flyway migration. Migration path will have a single Database-agent owner during that step; Backend and Database must not modify schema files concurrently. No destructive database command or production deployment is authorized.
- Owner: coordinator. Status: USER-AUTHORIZED PHASE; architecture/schema review and non-schema backend foundation underway. SRS remains PENDING APPROVAL.

### MG-013 contract decisions for v0.3 - coordinator proposal
- Version and route: explicitly version the MG-012 proposed contract to v0.3 and change `/v1/products` to the user-requested `/api/v1/products` and `/api/v1/products/{slug}`. The change must appear in the contract changelog; v0.2 remains historical, not silently overwritten.
- Error versus recoverable selection state: malformed query/filter/slug -> 400 using one API error envelope; absent or unpublished product -> indistinguishable 404; a syntactically valid but unavailable SKU remains a 200 PDP selection state (`selectedSkuId: null`, `selectionNotice: SKU_UNAVAILABLE`) and no-effective-price remains a 200 nullable price state (`price: null`, `priceStatus: unavailable`). This preserves product context and the prior SRS/MG-012 recovery behavior despite the new request's generic phrase “consistent API error responses”; this interpretation is explicitly open for the user's review at MG-013 delivery.
- Pagination: defer v0.2's mutation-stable snapshot token. v0.3 uses deterministic sort keys with immutable ID ties and page-number/offset pagination; consistency is guaranteed only while the queried dataset is unchanged. Snapshot query/token is not supported in this foundation and is rejected as an unknown parameter. Record drift/duplicates under concurrent catalog, price or inventory changes as a scale/write-volume risk for a future versioned index or cursor strategy.
- Filters: preserve the MG-012 query surface and same-SKU conjunction (category subtree; room/style/material/color taxonomy IDs; dimensions/price/rating/availability), with OR within repeated values and AND between groups. Category selection includes its descendant categories. This is a contract decision, not a new merchandising policy.
- Fulfillment: retain `stock`, `transfer`, `made_to_order` in persistent SKU fulfillment data. `transfer` is not seeded and maps to unavailable public availability until an approved transfer/cross-warehouse policy exists; do not promise stock or lead time from it.
- Demo marker and Homepage scope: demo seeds belong only to the development profile. Responses expose `meta.dataSource=demo|live` and the frontend shows the corresponding neutral banner. MG-012 Homepage hero/story remain editorial, but Collection cards/search use the API and never fall back to hardcoded product fixtures; preserve layout. Status: PROPOSAL TO BE INCORPORATED IN API v0.3; pending coordinator contract review before Frontend implementation.

### MG-013 coordinator contract/schema review - 2026-11-13
- Coordinator reviewed the BA v0.3 contract and database proposal against MG-012 and the pending SRS. The chosen API changes from v0.2 must remain explicit in the contract's changelog; this does not replace or approve the SRS baseline.
- Public package dimensions and weight are mandatory under SRS 8.2.1 / FR-CAT-04. Draft SKU storage may be nullable, but publication validation and the public DTO require them. Demo values must be marked as demo. Quantity/return policy, warranty and care remain nullable unless backed by sourced records. `madeToOrderAcknowledgementRequired` is a server-derived display marker true only for MTO; no acknowledgement or purchase endpoint is in this slice.
- The coordinator accepts the documented v0.3 public-read semantics for integration: malformed filters/slug -> structured 400; unpublished/absent product -> public 404; a valid but unavailable SKU and missing effective price are explicit 200 recovery/data states. This is the recorded interpretation of “consistent API errors” and remains reviewable by the user at MG-013 delivery.
- Schema design is conditionally accepted for migration preparation after the Database proposal is updated for the published-package requirement and nullable unsourced policy data. Required invariants: globally unique SKU code; unique complete product option tuple; publication requires one valid active SKU; SKU/channel price periods never overlap and preserve history; generated ATP is `on_hand - reserved - blocked >= 0`. Migration remains a separate sequential task and must test these constraints on PostgreSQL.
- No snapshot token is included in v0.3. Offset pagination may drift across concurrent catalog/price/availability changes; deterministic ordering only guarantees stable pages over an unchanged result set. Revisit before large or frequently mutated catalogs.
- The effective-price channel identifier is `storefront` (not the schema proposal's initial `web` label); channel currency is fixed to VND for this slice. The schema proposal and migration seed must use the contract's identifier consistently.
- Status: architecture/API review gate ACCEPTED WITH THE ABOVE DOCUMENTED CONDITIONS. SRS v1.0 remains PENDING APPROVAL. No claim of migration, endpoint, database or frontend integration completion is made here.

## MG-014 authentication foundation decisions - 2026-11-13
- The user authorized Spring Security, JWT access tokens, revocable refresh tokens, BCrypt, PostgreSQL, Flyway and Jakarta Validation for this bounded customer-authentication increment. No social login, Cart, Checkout, Payment, Orders or Admin implementation is authorized.
- Access tokens are short-lived Bearer JWTs returned to the frontend and retained only in runtime memory. Refresh tokens are high-entropy opaque values, stored server-side only as SHA-256 hashes, rotated on refresh, revocable on logout, and delivered in an HttpOnly, Secure-in-production, SameSite=Lax cookie scoped to `/api/v1/auth`.
- Cookie-authenticated refresh/logout requests use Spring CSRF double-submit protection (`XSRF-TOKEN` / `X-XSRF-TOKEN`) and configured CORS origins. Backend validates Origin for these endpoints. No token or password is stored in localStorage or logged.
- Registration requires verification. A hash-only verification token is persisted; local development responses may expose a development token because a mail provider is not approved. Production responses never expose a reset or verification token. Forgot-password responses remain generic and enumeration-safe; reset tokens are one-time and expire.
- BCrypt at cost 12 is required by the user’s explicit MG-014 direction. This is a documented variance from pending-SRS NFR-SEC-03’s memory-hard preference; reconsider Argon2id after this milestone. MFA, consent and mail-provider delivery remain deferred.
- MG-013 remains incomplete. Its later Catalog migration must use a version after auth migration V1 and may not overwrite auth schema history.

### MG-014 completion - 2026-11-13
- The bounded customer authentication/account slice is complete for user review. Implemented email/password registration with one-time verification, login/logout/refresh, current user, development password reset, profile update and address CRUD, plus the `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` and `/account/**` routes.
- Verification recorded: backend suite 37 tests with 0 failures/errors/skips (including the env-guarded PostgreSQL flow test), frontend lint and production build pass, browser integration covers the main auth/account journeys, axe reports 0 violations on the audited pages, and 390×844/reduced-motion checks pass. Flyway V1 applied to PostgreSQL 17.11 and the key uniqueness/default/audit constraints were checked. Details: `../quality/MG014_AUTH_QA.md`.
- BCrypt cost 12 remains an explicit user-approved variance from pending NFR-SEC-03. Revisit Argon2id after this milestone; do not describe BCrypt as SRS-compliant without the variance note.
- Development-only verification/reset token returns are a local-profile exception because no mail provider is approved. Production responses must keep them null and must not enable the local profile. Production SMTP/reset delivery is still open.
- Rate limiting/lockout is process-local and does not coordinate across instances. A shared edge or store-backed limiter is required before horizontal deployment.
- Out-of-scope SRS items remain open: phone signup/verification (FR-IDN-01), logout-all and session/device management (FR-IDN-02/06), admin MFA/RBAC management (FR-IDN-07/11), consent and marketing preferences (FR-IDN-08/09), account closure/export (FR-IDN-10), and production reset delivery (FR-IDN-03).
- Docker/Testcontainers was unavailable; the container-based DB path is recorded as BLOCKED, not passing. Cross-browser, real-device, 200% zoom, screen-reader, load and human visual-review checks were not completed. SRS v1.0 remains PENDING APPROVAL.
- Owner: coordinator. Status: COMPLETE FOR USER REVIEW; STOPPING BEFORE CART/CHECKOUT. MG-013 remains incomplete; its future migration must start at V2 or later.

### MG-014B closure decisions - 2026-11-17
- DEC-039 Guest Checkout: `PROPOSED_FOR_APPROVAL`. Allow guest checkout; authenticated customers receive saved addresses and order history. Human Product Owner approval is still required. No checkout implementation is authorized.
- Profile safety: default configuration must not activate `local`; development auth token responses require explicit local profile and `auth.dev-token-exposure=true`. Status: APPROVED FOR MG-014B implementation.
- Endpoint compatibility: `/api/v1/auth/me` is canonical; `/api/v1/account/me` remains a temporary compatibility alias. Status: APPROVED FOR MG-014B implementation.
- Coordination fallback: `FILE_FALLBACK` is active while the Hub returns `Transport closed`; no false Hub lock or acknowledgement is recorded.
- DEC-039 Guest Checkout: `APPROVED`. Guest Checkout is allowed and account creation is optional. Authenticated customers receive saved addresses, profile, order history and faster repeat checkout. Approved by: Product Owner. No checkout implementation is part of MG-014C.
### MG-015 prerequisite decision - 2026-11-17
- Decision ID: DEC-MG015-001
- Topic: Catalog authority prerequisite for Cart
- Proposal: Do not implement a cart that uses frontend fixtures, in-memory prices, or an SKU column without a valid catalog foreign key. Complete the missing MG-013 PostgreSQL catalog/product/SKU/price/inventory authority first, then add cart migration/API.
- Owner: Codex Integration Lead
- Reviewer: Antigravity Review Lead / Product Owner
- Status: PROPOSED
- Affected modules: catalog, pricing, inventory, cart, database migrations, frontend API integration
- SRS references: BR-CAR-01, BR-CHK-01, BR-PRC-01, BR-INV-01

### MG-013B review gate - 2026-11-17
- Decision ID: DEC-MG013B-001 (RESOLVED - FOUNDATION DELIVERED)
- Topic: Catalog/Pricing/Inventory foundation gate
- Proposal: Keep MG-013B implementation and MG-015 blocked until PostgreSQL Product/SKU/Price/Inventory schema, APIs, and frontend fixture-removal adapter exist and are reviewed.
- Owner: Codex Integration Lead
- Reviewer: Antigravity Review Lead / Product Owner
- Status: PROPOSED
- Affected modules: catalog, pricing, inventory, frontend Catalog/PDP, future cart
- SRS references: FR-CAT-01..11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, BR-CAR-01, BR-CHK-01

### MG-013B implementation ownership - 2026-11-17
- Decision ID: DEC-MG013B-002
- Topic: Sequential Catalog foundation implementation
- Proposal: Database migration/schema completes before backend API integration; frontend remains API-backed only after contract endpoints are available. V1 remains immutable. Cart remains out of scope.
- Owner: Codex Integration Lead
- Reviewer: Antigravity Review Lead
- Status: APPROVED FOR THIS MILESTONE
- Affected modules: catalog, pricing, inventory, frontend Catalog/PDP
- SRS references: FR-CAT-01..11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04

### MG-013B contract delta - 2026-11-17
- Decision ID: DEC-MG013B-003
- Topic: Catalog pagination and qualitative availability
- Proposal: Implement the explicit MG-013B request defaults (`pageSize=24`, bounded 1..48) and expose `low_stock` as a qualitative state when ATP is positive but at/below the documented threshold. Existing v0.3 contract text using a different default must be reconciled in the API document.
- Owner: Codex Integration Lead
- Reviewer: Antigravity Review Lead / Product Owner
- Status: PROPOSED
- Affected modules: Catalog API, Inventory availability mapping, frontend Catalog/PDP
- SRS references: FR-CAT, FR-SRH, FR-PDP, BR-INV-01

### MG-015 implementation ownership - 2026-11-17
- Decision ID: DEC-MG015-002
- Topic: Cart authority and ownership
- Proposal: Cart stores customer intent only. Current price, availability and totals are read from Catalog/Pricing/Inventory on every cart read/mutation. Guest identity is an opaque HttpOnly `MG_CART` token whose SHA-256 hash is stored; authenticated identity derives from the JWT principal. Merge is transactional, deterministic and idempotent. No inventory reservation or checkout behavior is included.
- Owner: Codex Integration Lead
- Reviewer: Antigravity Review Lead / Product Owner
- Status: APPROVED FOR THIS MILESTONE
- Affected modules: cart, catalog, pricing, inventory, auth security, frontend cart
- SRS references: FR-CAR-01..10, BR-CAR-01, BR-CHK-01, BR-INV-01..04, DEC-039
- Antigravity Review Lead Disposition: CONCUR & APPROVED. Antigravity agrees that Cart cannot perform authoritative repricing or ATP checks without the underlying PostgreSQL catalog/SKU/price/inventory schema from MG-013. Implementation sequencing gate confirmed: Codex must establish authoritative PostgreSQL catalog tables (V2 migration) before applying cart migrations.

### MG-015 Cart & Repricing Foundation Decisions - 2026-11-17

- DEC-042 Cart Pricing & Stock Invariants:
  - Policy: Cart does NOT lock price. Cart does NOT reserve stock. Server values are authoritative. Client submitted prices are completely ignored. Physical stock holds occur only upon Checkout confirmation with a 15-minute expiring TTL.
  - Owner: BA / Architect (Antigravity Review Lead)
  - Approver: Product Owner / Codex Integration Lead
  - Status: APPROVED FOR MG-015 SPECIFICATION

- DEC-043 Guest-to-User Cart Merge Policy:
  - Policy: Upon sign-in or registration, the guest cart (identified by `MG_CART` cookie) is merged into the authenticated user's cart. If the same SKU exists in both, quantities are summed (capped at max line limit = 10 units). The merge operation is idempotent and invalidates the guest token.
  - Owner: BA / Architect
  - Status: APPROVED FOR MG-015 SPECIFICATION

- DEC-044 Guest Cart Token Entropy & Cookie Security:
  - Policy: `cart_token` must be a cryptographically secure random value (UUIDv4 or 32 random bytes). Persisted server-side as SHA-256 hash. Delivered via `HttpOnly`, `SameSite=Lax`, `Secure` (in prod), Path=`/api/v1/cart` cookie. State-changing requests enforce CSRF double-submit token.
  - Owner: QA / Security
  - Status: APPROVED FOR MG-015 SPECIFICATION

### MG-017B Product Owner decisions - 2026-12-04

- `PO-DEC-ADM-01` (superseded by MG-022C, Product Owner approval 2026-12-12): Staff password-only login is permitted in local and production. MFA records and optional challenge support remain, while password-only sessions carry `admin_mfa=false`. This is a bounded authentication decision, not SRS v1.0 approval.
- `PO-DEC-ADM-02`: Inventory adjustments over 20 units or 50,000,000 VND require Maker-Checker; the requester cannot approve their own request.
- `PO-DEC-ADM-03`: COD is marked `PAID` only after separate reconciliation confirms actual receipt; `DELIVERED` does not imply `PAID`.
- `PO-DEC-ADM-04`: Apply least privilege, PII masking and audit logging for sensitive personal-data access.
- `PO-DEC-ADM-05`: Product/SKU hard delete is prohibited; use `ARCHIVE` or disable selling.

### PO-approved amendment MG-ADMIN - 2026-12-14

Product Owner approved a narrow amendment to `PO-DEC-ADM-05`:

- `ADMIN` and `OPERATIONS` may create, update, publish and stop selling products, and may read/write product pricing through the product-management workflow. `admin:catalog:write` and `admin:pricing:write` are available to both roles.
- Only `ADMIN` may permanently delete a product, and only while it is `DRAFT`, has no SKU and has no order/cart reference, reservation, inventory balance/transaction/adjustment, or price history.
- SKU identity and price history remain immutable. Products with SKUs or business data must be stopped from selling. No business records are cascade-deleted.
- Product deletion is transaction-guarded, checks database references, and records an append-only audit event. Rejected deletion returns a clear reason and recommends stopping sales.

This amendment is limited to product management and does not approve SRS v1.0 or hard deletion of SKUs.

Product Owner final permission clarification (2026-12-14): ADMIN and OPERATIONS may read and write product pricing in the same product-management workflow. This does not grant unrelated inventory, staff, order, or audit permissions.

Status: APPROVED FOR PRODUCT MANAGEMENT SCOPE ONLY. SRS v1.0 remains pending approval; other policies remain proposed or deferred.

### ADM-06 Dashboard RBAC - 2026-12-08

Product Owner Phùng Khắc Phúc explicitly approved this Dashboard permission matrix:

- `ADMIN` and `OPERATIONS`: full Dashboard.
- `WAREHOUSE`: order status, recent orders and inventory alerts; individual order totals are allowed, aggregate financial KPIs are not.
- `CUSTOMER_SERVICE`: order status and recent orders; individual order totals are allowed, aggregate financial KPIs are not.

Status: APPROVED for MG-019 Dashboard scope only. SRS v1.0 remains pending approval; this does not approve MG-020 or other deferred business policies.
