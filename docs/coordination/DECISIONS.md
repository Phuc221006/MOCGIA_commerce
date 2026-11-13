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

### Q-02 - OPEN

- Question: Cho phép guest checkout hay bắt buộc tài khoản?
- Source owner: PO.
- Source due milestone: Trước UX checkout.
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
