# Mộc Gia Commerce — Backlog

Updated 2026-12-11 against merged `main` (`325e009`). SRS v1.0 and material business/provider decisions still require Product Owner approval.

| Priority | Status | Item | Evidence / next action |
| --- | --- | --- | --- |
| P0 | NEXT | MG-022 Production Hardening | Define production architecture, secrets, managed PostgreSQL, observability, backup/restore, migration gates, CI/CD, threat model and release acceptance. |
| P1 | OPEN | SRS and production policy approval | Approve SRS gaps and decisions for payment provider, COD settlement, refunds, fulfillment, PII operations and inventory policy. |
| P1 | DEFERRED | Real payment integration | Select and approve a provider; keep Payment Simulator QA/demo-only until then. |
| P1 | DEFERRED | Production fulfillment and after-sales | Define carrier, return, refund and independent fulfillment/installation policies before implementation. |
| P2 | DEFERRED | Advanced inventory operations | Batch/serial tracking, transfers, cycle counts and advanced valuation remain outside the MVP. |
| DONE | MERGED | MG-019 Admin Dashboard | PR #16 merged; final dashboard reports and browser evidence retained. |
| DONE | MERGED | MG-020 Simple Inventory Management | PR #17 merged; inventory API, approvals, ATP and QA evidence retained. |
| DONE | MERGED | MG-021 Simple Order Management and COD | PR #18 merged; order lifecycle, cancellation, COD reconciliation and final regression evidence retained. |
| DONE | BASELINE | Catalog-30 and Admin Foundation/Product Management | V6 catalog and V7/V8 admin capabilities are on main with their reports and contracts. |

No backlog item authorizes production deployment, migration edits or SRS sign-off by itself.
