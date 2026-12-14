[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envPath = Join-Path $root '.env.staging'
$composePath = Join-Path $root 'compose.staging.yaml'
if (-not (Test-Path -LiteralPath $envPath)) { Write-Output 'No MG-023A staging environment file; nothing to stop.'; exit 0 }
Push-Location $root
try {
    docker compose --project-name mocgia-mg023a --env-file $envPath -f $composePath --profile local-staging down
    if ($LASTEXITCODE -ne 0) { throw 'Could not stop the MG-023A staging stack.' }
    Write-Output 'Stopped MG-023A staging containers and network. Persistent database/media/Caddy volumes were retained.'
} finally { Pop-Location }
