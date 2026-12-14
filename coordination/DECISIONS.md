# Recovery decision index

Updated 2026-11-30. This file introduces **no new product or architecture approval**. The durable historical decision record is `docs/coordination/DECISIONS.md`; read it and the source SRS before interpreting status. SRS v1.0 is pending approval.

## RECOVERY-001 operational scope

- User authorized secure recovery, private-branch synchronization and a PR without merge in the RECOVERY-001 request. This authorizes a project snapshot, not additional business features, production deployment, Git history rewrite or approval of pending SRS/ADR decisions.
- The repository was observed as `private` through the connected GitHub repository lookup on 2026-11-30. Recheck before push. Evidence and command outcomes belong in `coordination/reports/RECOVERY-001.md`.
- Existing approved milestone decisions are recorded only in `docs/coordination/DECISIONS.md` (including scoped MG-013 stack authorization and DEC-039 guest checkout). Open policy decisions remain open.

No new decision is recorded here without the authorized decision maker's approval.

## MG-017B Product Owner decisions — 2026-12-04

The Product Owner explicitly approved the following bounded Admin Foundation policies:

- `PO-DEC-ADM-01` (superseded by MG-022C): Staff may sign in with email and password in local and production. MFA enrollment and verification remain available for optional future activation; password-only sessions must carry `admin_mfa=false`. Approved by the Product Owner on 2026-12-12.

The earlier local/demo-only exception and mandatory production MFA rule are superseded. Existing MFA tables, secrets, recovery codes, RBAC, JWT/session controls and audit logging are retained. This does not approve SRS v1.0.
- `PO-DEC-ADM-02`: Inventory adjustments over 20 units or 50,000,000 VND require Maker-Checker; the requester cannot approve their own request.
- `PO-DEC-ADM-03`: COD is marked `PAID` only after separate reconciliation confirms actual receipt; `DELIVERED` does not imply `PAID`.
- `PO-DEC-ADM-04`: Apply least privilege, PII masking and audit logging for sensitive personal-data access.
- `PO-DEC-ADM-05`: Product/SKU hard delete is prohibited; use `ARCHIVE` or disable selling.

### MG-ADMIN final PO clarification - 2026-12-14

The Product Owner approved ADMIN and OPERATIONS read/write access to product pricing as part of product management. Product deletion removes only product associations; physical media assets are retained because managed media URLs can be shared. This is scoped to catalog/pricing management and grants no additional inventory, staff, order, or audit permissions. See `docs/coordination/DECISIONS.md` for the durable decision record.

### PO-approved amendment MG-ADMIN - 2026-12-14

Product Owner approved a narrow amendment to `PO-DEC-ADM-05`: ADMIN and OPERATIONS may create, update, publish and stop selling products; ADMIN alone may permanently delete only DRAFT products with no SKU or business references. SKU identity and price history remain immutable, business rows are never cascade-deleted, and rejected deletes recommend stopping sales. The API records deletion in the append-only audit log. Physical managed media is retained when a product is deleted to protect shared URLs. The Product Owner additionally approved ADMIN and OPERATIONS read/write access to product pricing within this product-management workflow; unrelated role permissions are unchanged. This does not approve SRS v1.0.

Status: APPROVED FOR MG-017B FOUNDATION SCOPE ONLY. SRS v1.0 remains pending approval. Maker-Checker execution, PII workflows, COD reconciliation and Product Management CRUD remain deferred unless separately implemented and reviewed.

## MG-POLICY-001 — Single Workspace Policy — 2026-12-07

Approved by Product Owner:
- Do not create additional project folders, repository clones, or new Git worktrees.
- Do not delete existing worktrees without explicit authorization.
- Continue `MG-018G` work inside the existing `mocgia-commerce-mg-018g` workspace.
- Coordinate via file locks and do not edit concurrently locked files or switch branches while the other agent is active.
- After `MG-018G` sign-off, transition to the primary `mocgia-commerce` workspace per Integration Lead instructions.

## ADM-06 — Dashboard RBAC — 2026-12-08

Product Owner Phùng Khắc Phúc explicitly approved Dashboard RBAC:

- `ADMIN` and `OPERATIONS`: full Dashboard access.
- `WAREHOUSE`: order status, recent orders and inventory alerts; may view individual order totals but not aggregate financial KPIs.
- `CUSTOMER_SERVICE`: order status and recent orders; may view individual order totals but not aggregate financial KPIs.

Status: APPROVED for MG-019 Dashboard scope only. This does not approve SRS v1.0, inventory mutation, COD reconciliation or MG-020.
