# DEMO 1201 Final Integration Report

Date: 2026-12-01  
Branch: `demo/1201-checkout`  
Commit: `73a8d05` (backend blocker fixes; branch includes Draft PR checkpoint `c0fe04d`)  
Draft PR: #5

## Evidence

- PostgreSQL QA: `127.0.0.1:55433/mocgia_qa_004b`, PostgreSQL 17.12, Flyway V5-compatible runtime.
- Backend full regression with isolated QA environment: 0 failures/errors; catalog 14, cart 12, checkout concurrency/integration 12, auth 34, payment 1, shared 3. Inventory suite was skipped by its environment guard in this run; focused reservation evidence remains 5/5 on `c997b49`.
- Checkout/payment focused evidence: 14/14 PASS, including concurrent last-stock protection and 100 duplicate payment-event replay.
- Frontend `npm run lint`: PASS.
- Frontend production `npm run build`: PASS; routes include `/checkout`, `/orders`, `/orders/[orderNumber]`, `/orders/lookup`.
- QA runtime restarted with `scripts/demo-start.ps1`: backend PID 16496 on `http://127.0.0.1:8082`, frontend listener PID 16668 on `http://localhost:3001`; Catalog and frontend health returned HTTP 200.
- Runtime API presence checks: checkout quote route exists (GET returns 405), authenticated orders route returns 401, demo event route exists (unknown attempt returns 404).

## Fixes in final integration

- COD checkout consumes its reservation immediately; expiry now targets only `PENDING_PAYMENT`, preventing confirmed COD cancellation after 15 minutes.
- Guest cart responses expire the legacy `/api/v1/cart` cookie while issuing the `/api/v1` cookie, and stale guest tokens are reissued rather than returning a permanent 404.
- Saved addresses may have nullable ward values without failing checkout validation.

## Demo flow and limitations

Use `http://localhost:3001/catalog` and follow Catalog → PDP → Cart → Checkout → COD or QA/demo Simulator → Confirmation. The simulator is disabled outside explicit QA/demo profiles and does not process real money or card data. Simulator success consumes demo stock because fulfillment is not implemented. COD and pending simulator reservations use the provisional 15-minute classroom TTL.

Independent browser QA and Antigravity's final Issue #4 verdict remain required before calling this release `DEMO READY`. No production deployment or merge to main was performed.
