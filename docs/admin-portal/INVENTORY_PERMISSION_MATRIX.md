# Inventory Permission Matrix — MG-020A

Status: proposed for Product Owner/Ops/Security review. Existing role checks
remain authoritative; this proposal does not grant permissions in code.

All staff access requires the existing full MFA check and server-side RBAC.
Customer, anonymous and pre-auth tokens must receive denial. Warehouse scope
must be checked per warehouse when that scope is defined; a role alone is not
enough.

| Capability | ADMIN | OPERATIONS | WAREHOUSE | CUSTOMER_SERVICE |
|---|---|---|---|---|
| List warehouses/balances | Proposed read | Proposed read | Proposed scoped read | Proposed availability-only read |
| Inventory detail/history | Proposed read | Proposed read | Proposed scoped read | No |
| Stock receipt/issue | Not granted by default | Not granted | Proposed scoped mutation | No |
| Adjustment request | Proposed oversight | Proposed request, subject to scope | Proposed request, subject to scope | No |
| Approve/reject Maker-Checker | Proposed designated approver | Proposed only if separately approved | No self-approval; designated checker only | No |
| Block/unblock | Not granted by default | Not granted by default | Proposed scoped mutation | No |
| Dashboard inventory alerts | Approved by ADM-06 | Approved by ADM-06 | Approved by ADM-06 | No |

`ADMIN` is not assumed to have unrestricted write permission. `OPERATIONS`
does not receive write access merely because it can manage catalog/pricing in
other modules. The final matrix requires explicit PO/Ops/Security confirmation
for mutation and warehouse-scope decisions.
