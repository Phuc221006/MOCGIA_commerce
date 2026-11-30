# DEMO 1201 Runtime QA

## TASK

DEMO-1201-A-QA — reproducible classroom-demo runtime and verification evidence.

## SRS REFS

UC-04 Checkout, UC-05 Payment; NFR reliability and security constraints. SRS v1.0 is pending approval.

## FILES CHANGED

- `scripts/demo-start.ps1`
- `docs/demo/DEMO_STARTUP.md`
- this report

## BASELINE EVIDENCE

At recovery baseline `75bda4561458964640cf8ca3632d119b958e62b0`, `RECOVERY-004B` recorded backend `http://127.0.0.1:8082`, frontend `http://localhost:3001`, isolated PostgreSQL `mocgia_qa_004b` on loopback port `55433`, a JDK 21 backend build, frontend production build, API/HTTP Catalog checks, and Playwright Catalog smoke PASS. Its backend regression evidence is 68/68, zero skipped/failures/errors.

## TESTS

Baseline runtime health commands to repeat after every integrated checkpoint:

```powershell
Invoke-WebRequest 'http://127.0.0.1:8082/api/v1/products?page=1&pageSize=1' -UseBasicParsing -TimeoutSec 10
Invoke-WebRequest 'http://127.0.0.1:3001/catalog' -UseBasicParsing -TimeoutSec 10
```

The integrated P0 tests are pending backend/frontend implementation. This report deliberately does not claim them as passed.

## DEPENDENCIES

`RECOVERY-004B` local QA helpers and ignored DPAPI credential store; integrated DEMO-1201-A build.

## RISKS

The helper invokes an existing local QA environment whose secrets and PostgreSQL container are intentionally not in Git. A machine restart or a missing DPAPI secret requires recovery by the authorized local operator. No production URL or deployment exists.

## STATUS

Baseline startup documentation complete; final P0 runtime evidence pending integration.
