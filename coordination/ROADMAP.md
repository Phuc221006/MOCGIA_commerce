# Recovery and delivery roadmap

Updated 2026-12-08 after MG-018G-F/MG-018H. This sequence records gates, not dates or sign-offs. SRS v1.0 remains pending approval.

1. **Baseline stabilization:** integrate only verified catalog-30 changes, preserve applied migrations/data, and record clean DB, frontend and browser evidence.
2. **SRS and contract gate:** complete SRS gap review and approve applicable ADR/API/ERD decisions before new business scope.
3. **Safety and verification:** keep production/default Flyway schema-only, resolve remaining provider/credential policies and maintain current browser QA evidence.
4. **Admin Foundation:** implement backend MFA/RBAC/audit foundation on forward V7, then hand off the frozen contract to Antigravity for frontend and independent QA.
5. **Product Management planning:** approve product/SKU/media/price lifecycle and API/permission contracts; do not change V1–V7 applied migrations.
6. **Next vertical slice after approval:** checkout, immutable order snapshot, expiring reservation and verified payment webhook, followed by fulfillment and after-sales with independent statuses.

No production deployment or main merge is authorized by this roadmap.

MG-018G/MG-018H checkpoint: V8 Product Management is independently accepted on `integration/mg-018g` at PR #15 HEAD `72e183a`. MG-019A dashboard backend and MG-019B frontend are implemented, but the MG-019-C release gate is conditional pending authenticated address-flow and Storefront E2E rerun. Inventory Maker-Checker execution and COD reconciliation remain deferred. Main merge requires explicit Product Owner approval.
