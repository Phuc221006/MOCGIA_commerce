$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$runtime = Join-Path $root '.coordination/recovery-004b'
if (-not (Test-Path (Join-Path $runtime 'start-backend.ps1'))) {
    throw 'QA runtime helpers are missing. Follow docs/demo/DEMO_STARTUP.md to restore the approved local QA environment.'
}

& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $runtime 'start-backend.ps1')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $runtime 'start-frontend.ps1')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Invoke-WebRequest 'http://127.0.0.1:8082/api/v1/products?page=1&pageSize=1' -UseBasicParsing -TimeoutSec 10 |
    Select-Object StatusCode
Invoke-WebRequest 'http://127.0.0.1:3001/catalog' -UseBasicParsing -TimeoutSec 10 |
    Select-Object StatusCode
