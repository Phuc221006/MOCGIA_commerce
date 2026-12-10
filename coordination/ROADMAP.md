# Mộc Gia Commerce — Roadmap

Updated 2026-12-11 against merged `main` at `325e009`. This roadmap records delivery gates, not approvals or deployment authorization. SRS v1.0 remains pending approval.

## Completed delivery slices

1. Catalog stabilization: explicit demo-data isolation and the 30-product V6 catalog.
2. Admin Foundation: staff MFA, RBAC, audit and secure QA provisioning.
3. Product Management: category/product/SKU/media/price lifecycle.
4. MG-019: read-only Admin Dashboard with separated COD captured money and simulator totals.
5. MG-020: simple inventory balances, movements, ATP protection and approval workflow.
6. MG-021: admin order management, fulfillment transitions, safe cancellation and manual COD reconciliation.

## Current gate

Main contains the accepted MG-019, MG-020 and MG-021 slices. The project is suitable for continued QA and design review, not yet for a production deployment claim. The Payment Simulator remains QA/demo-only and the SRS is not signed off.

## Next priority — MG-022 Production Hardening

1. Complete SRS gap review and record Product Owner decisions.
2. Define production threat model, authentication/session policy, RBAC review, PII handling and audit retention.
3. Define managed PostgreSQL, secret management, backup/restore, migration promotion and rollback procedures.
4. Add production observability, health checks, rate limiting, alerting and incident runbooks.
5. Establish CI/CD with dependency/security scans, isolated integration tests and environment promotion gates.
6. Decide payment provider, COD settlement, refunds, fulfillment and after-sales scope before implementing those integrations.
7. Run a formal Product Owner release gate; do not deploy or merge production configuration before approval.

## Deferred scope

Real online payment, automated COD reconciliation, carrier integration, automatic refunds, advanced fulfillment and advanced inventory workflows are deferred. MG-022 must not silently expand into those features without approved contracts.
