[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envPath = Join-Path $root '.env.staging'
$composePath = Join-Path $root 'compose.staging.yaml'
$project = 'mocgia-mg023a'

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker CLI was not found.' }
if (-not (Test-Path -LiteralPath $envPath)) { throw '.env.staging is missing; start isolated staging first.' }

$settings = @{}
foreach ($line in Get-Content -LiteralPath $envPath) {
    if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$') { $settings[$matches[1]] = $matches[2] }
}
if ($settings.POSTGRES_DB -ne 'mocgia_staging') {
    throw 'Refusing provisioning: .env.staging does not target the fixed staging database mocgia_staging.'
}

foreach ($service in @('db', 'backend')) {
    $id = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q $service).Trim()
    if ($LASTEXITCODE -ne 0 -or -not $id) { throw "Staging service '$service' is not running. Start staging and retry." }
    $state = (& docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' $id).Trim()
    if ($state -ne 'healthy') { throw "Staging service '$service' is not healthy ($state)." }
}

Write-Output 'Starting an interactive, non-web provisioning runner. Password input is hidden and never passed as an argument.'
$composeArgs = @(
    '--project-name', $project, '--env-file', $envPath, '-f', $composePath, '--profile', 'local-staging',
    'run', '--rm', '--no-deps', '--interactive', '--tty', '--entrypoint', 'java', 'backend',
    '-jar', '/app/app.jar', '--spring.profiles.active=prod,staging', '--spring.main.web-application-type=none',
    '--mg023a.provision-warehouse.enabled=true', '--mg023a.provision-warehouse.database-name=mocgia_staging'
)
& docker compose @composeArgs
if ($LASTEXITCODE -ne 0) { throw "Staging WAREHOUSE provisioning failed with exit code $LASTEXITCODE." }
Write-Output 'Provisioning CLI exited successfully. The new account is limited to staging and its creation is audited.'
