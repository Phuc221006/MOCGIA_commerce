# RECOVERY-004B — QA runtime environment

Date: 2026-12-01. Owner: Codex. Scope: local QA runtime for Antigravity RECOVERY-003B. SRS v1.0 remains pending approval. No business logic or production/remote environment was changed.

## Ready endpoints

- Backend QA: `http://127.0.0.1:8082` — Java PID `20112`.
- Frontend QA: `http://127.0.0.1:3001` — npm parent PID `31444`, Node listener PID `13336`.
- Existing frontend on port 3000: PID `28584`; left running and untouched.
- Backend log: `.coordination/recovery-004b/backend-qa.stdout.log`; stderr: `.coordination/recovery-004b/backend-qa.stderr.log`.
- Frontend log: `.coordination/recovery-004b/frontend-qa.stdout.log`; stderr: `.coordination/recovery-004b/frontend-qa.stderr.log`.
- Browser evidence: `.coordination/recovery-004b/catalog-smoke.png`.

The `.coordination/recovery-004b` runtime files are Git-ignored local evidence. They contain no plaintext credential. PIDs are valid for the current runtime only.

## Runtime and database

- Default `java` and Maven wrapper resolve to Oracle Java 24.0.2; `JAVA_HOME` was unset.
- Oracle JDK 21.0.10 LTS is installed at `C:\Program Files\Java\jdk-21.0.10` and was selected explicitly for the QA backend build and process. Maven wrapper is Apache Maven 3.10.0.
- Docker CLI 29.6.2 is installed. The restricted agent context cannot open the Docker named pipe, but the host context verified the containers. Antigravity does not need Docker access while this runtime remains active.
- PostgreSQL 17 runs in the pre-existing isolated test container `mocgia-rec002-pg-20261130`, published only on `127.0.0.1:55433`.
- QA uses the new database `mocgia_qa_004b` in that test container. Development PostgreSQL on `127.0.0.1:5432` and database `mocgia` were not changed.
- The rotated test credential is loaded from `.coordination/recovery-002b/test-environment.dpapi` through Windows DPAPI and is never printed or committed.
- Backend uses explicit Flyway locations `classpath:db/migration/schema,classpath:db/migration/demo`. QA history contains successful V1, V2, V3 and V4. Counts are 8 products, 12 SKUs, 12 prices and 12 inventory balances.

## Build and dependency evidence

- Backend package built with JDK 21 and the existing Maven repository. The JAR contains structural V1, V2, V4 and opt-in demo V3 in the expected locations.
- Frontend production build passed with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8082`.
- `@playwright/test` 1.65.1 is installed as a development dependency. The installed Chromium 1255 binary launched headlessly.

## Smoke verification

- Backend catalog API returned HTTP 200.
- Backend returned `Access-Control-Allow-Origin: http://localhost:3001` for the QA frontend origin.
- Frontend `/catalog` returned HTTP 200.
- Playwright Chromium loaded `/catalog`, called the backend API, and verified the UI rendered the first returned demo product: PASS.
- The frontend server held an established connection from PID 13336 to backend PID 20112 during verification.

## Commands for Antigravity

Check readiness:

```powershell
Invoke-WebRequest 'http://127.0.0.1:8082/api/v1/products?page=1&pageSize=1' -UseBasicParsing -TimeoutSec 10
Invoke-WebRequest 'http://127.0.0.1:3001/catalog' -UseBasicParsing -TimeoutSec 10
```

Restart only if a task-owned process has stopped. Run the backend helper from the same Windows user in a normal host PowerShell so DPAPI can read the rotated local secret:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .coordination\recovery-004b\start-backend.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .coordination\recovery-004b\start-frontend.ps1
```

Run the browser smoke test:

```powershell
$env:NODE_PATH=(Resolve-Path 'frontend\node_modules').Path
node .coordination\recovery-004b\browser-smoke.cjs
```

Stop only the processes recorded by this task:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .coordination\recovery-004b\stop-qa.ps1
```

## Limits

The QA database and runtime are local to this workstation. A machine restart stops the processes; the isolated database remains in the existing test container. Starting the backend again requires that container to remain running. No database, container, volume or pre-existing process was deleted or stopped.
