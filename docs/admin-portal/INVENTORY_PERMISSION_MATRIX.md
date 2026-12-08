# Inventory Permission Matrix — MG-020A

Status: MG-020C MVP implementation. Existing role checks are reused; no new
role system is introduced.

All staff access requires the existing full MFA check and server-side RBAC.
Customer, anonymous and pre-auth tokens must receive denial. Warehouse scope
must be checked per warehouse when that scope is defined; a role alone is not
enough.

| Capability | ADMIN | OPERATIONS | WAREHOUSE | CUSTOMER_SERVICE |
|---|---|---|---|---|
| List balances/summary/history | Read | Read | Read | No |
| Stock receipt/issue | No | No | Write | No |
| Adjustment request | No | No | Create pending request | No |
| Approve/reject Maker-Checker | Approve/reject, no self-approval | No | No self-approval | No |
| Block/unblock | Not granted by default | Not granted by default | Proposed scoped mutation | No |
| Dashboard inventory alerts | Approved by ADM-06 | Approved by ADM-06 | Approved by ADM-06 | No |

`ADMIN` is not granted stock mutation. `OPERATIONS` remains read-only. The
implemented MVP uses all active warehouses because no warehouse-scope model
exists; multi-scope allocation and transfer remain deferred.
