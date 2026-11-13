# Security and testing strategy proposal
Owner: Lead / PM, future QA Security reviewer. Task MG-005. Status PROPOSED; no QA/security sign-off.
References: SRS sections 10, 12.4-12.10, 13 and 15; NFR-SEC-01..16, NFR-PRV-01..06, NFR-A11Y-01..05, NFR-DR-01..05, DR-01..10.

## Design security work
Threat-model customer browser, staff browser, API, worker, database, PSP, logistics and storage trust boundaries. Prioritize price tampering, IDOR/BOLA, warehouse scope bypass, fake/duplicate/reordered webhooks, overselling, refund races, malicious upload and PII/secret leakage.
Map ASVS Level 2 scope per SRS; admin MFA, object/action/scope checks on every protected command, secure sessions and CSRF, abuse controls, schema validation and parameterized queries. Secret manager and rotation, masked structured logs, encrypted storage/backup and private evidence assets. No PAN/CVV or sensitive tokens in app logs. Upload validation includes signatures, limits and malware quarantine.
Consent is separate, versioned and withdrawable. Analytics tags obey approved consent policy; privacy requests require identity checks and SLA. Retention/legal hold and data residency require Legal/Security decisions Q-22/23. This plan does not certify legal compliance; SRS requires legal review at design and release gates.

## Test layers and acceptance evidence
- Unit/property: pricing/rounding/discount allocation, transition guards, policy validation and return/refund bounds.
- Real-database integration with concurrency barriers: final SKU purchase (TS-CHK-01), order timeout-after-commit replay (TS-CHK-02), quote expiry/change (TS-CHK-03), failed transaction no orphan rows, adjustment while reserved, canonical option uniqueness, ledger rebuild.
- Payment contracts/simulator then chosen PSP sandbox: fake redirect (TS-PAY-01); invalid signature/replay (TS-PAY-02); 100 duplicate webhook deliveries (TS-PAY-03); amount/currency mismatch (TS-PAY-04); refund timeout retry (TS-PAY-05); out-of-order events, different IDs for same capture and expiry/callback race. Simulator results never substitute for PSP readiness.
- State/quantity tests: forbidden order transition TS-ORD-01; cancel racing pick/payment TS-CAN-01; wrong scan TS-FUL-01; tracking reorder TS-FUL-02; partial quantities TS-FUL-03; competing return claims TS-RET-01; damaged return cannot add ATP TS-RET-02; voucher quota race TS-PRM-01.
- Authorization/upload/privacy: TS-SEC-01..03, TS-PRV-01; negative object and warehouse scope tests, maker-checker self-approval rejection, private asset download expiry.
- UI critical journey FE-03..07 plus admin scoped catalog/inventory, mobile >=320px, 200% zoom, keyboard/screen reader, field errors and consent. TS-A11Y-01 plus browser N-1 per NFR-COM-01.
- Fault injection: crash after outbox commit, after PSP effect before local ACK, duplicate jobs, queue loss/replay, restore without repeated financial or notification effects.
- Performance TS-PERF-01 using agreed representative data: mobile PLP/PDP LCP p75 <=2.5s; read API p95 <=500ms; cart write <=800ms; order internal <=1.5s; search <=700ms; 300 read requests/s and 30 orders/min with 30% headroom. These are SRS baselines pending Q-19 capacity confirmation, not measured outcomes.
- Operations: observability trace IDs, queue backlog age and DLQ ownership; reconciliation detects anomalies within 15min or approved schedule. TS-REC-01 duplicate settlement and control totals; TS-DR-01 encrypted restore/replay. SRS availability targets 99.9% storefront/API and 99.5% admin in operating hours; RPO <=15min/RTO <=4h require restore evidence and Q-20 confirmation.

## CI and release gates
Proposed CI: lint/typecheck, unit, secret/dependency/SAST scans, immutable build, database integration/contract, critical UI; DAST/performance/a11y/DR in appropriate environments. Synthetic/masked data only outside production. Versioned expand-migrate-contract migrations, rehearsal and forward-fix/rollback evidence.
Before sprint: DoR includes approved-enough rules/contracts/prototype and no blocking decision. Before release: 100% Must-to-test coverage and critical path pass, no S1/S2, no unresolved Critical/High security outside formal exception, NFR evidence, UAT sign-off, migration reconciliation, legal/provider readiness, runbooks/monitoring/rollback rehearsal. No release or deployment authorized by this document.
No runtime tests have been executed in Phase 1: this is a planned strategy; actual verification is source, traceability and peer review.

