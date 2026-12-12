[CmdletBinding()]
param([switch]$Build)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if ($Build) {
    & (Join-Path $PSScriptRoot 'STOP.ps1')
    Push-Location (Join-Path $root 'backend')
    try { & .\mvnw.cmd package -DskipTests; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
    finally { Pop-Location }
}
& (Join-Path $PSScriptRoot 'START_ALL_DEMO.ps1')
