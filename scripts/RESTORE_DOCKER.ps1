[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$BackupDirectory)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envPath = Join-Path $root '.env.staging'
$composePath = Join-Path $root 'compose.staging.yaml'
$project = 'mocgia-mg023a'
if (-not (Test-Path -LiteralPath $envPath)) { throw 'MG-023A staging configuration is missing.' }
$values = @{}
foreach ($line in Get-Content -LiteralPath $envPath) { if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$') { $values[$matches[1]] = $matches[2] } }
if ($values.POSTGRES_DB -ne 'mocgia_staging') { throw 'Restore helper is restricted to the MG-023A staging database.' }
$backupRoot = (Resolve-Path -LiteralPath $BackupDirectory).Path
$manifestPath = Join-Path $backupRoot 'manifest.json'
$dbFile = Join-Path $backupRoot 'database.dump'
$mediaFile = Join-Path $backupRoot 'media.tar.gz'
if (-not (Test-Path -LiteralPath $manifestPath) -or -not (Test-Path -LiteralPath $dbFile) -or -not (Test-Path -LiteralPath $mediaFile)) { throw 'Backup manifest, database dump, or media archive is missing.' }
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
if ($manifest.stack -ne $project -or $manifest.database -ne 'mocgia_staging' -or $manifest.databaseFile -ne 'database.dump' -or $manifest.mediaFile -ne 'media.tar.gz') { throw 'Backup manifest does not identify the expected MG-023A staging artifacts.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $dbFile).Hash -ne $manifest.databaseSha256) { throw 'Database backup hash verification failed.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $mediaFile).Hash -ne $manifest.mediaSha256) { throw 'Media backup hash verification failed.' }
Write-Output 'This restore replaces the isolated mocgia_staging PostgreSQL database and overlays its managed-media volume.'
Write-Output "Backup timestamp: $($manifest.createdAt)"
$confirmation = Read-Host 'Type RESTORE mg023a staging to continue'
if ($confirmation -cne 'RESTORE mg023a staging') { throw 'Restore cancelled; no staging data was changed.' }
$dbId = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q db).Trim()
$backendId = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q backend).Trim()
if (-not $dbId -or -not $backendId) { throw 'The MG-023A database and backend must be running before restore.' }
$nonce = [Guid]::NewGuid().ToString('N')
$dbTmp = "mg023a-restore-$nonce.dump"
$mediaTmp = "mg023a-restore-$nonce.tar.gz"
Push-Location $root
try {
    docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging stop backend frontend | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not pause MG-023A application containers.' }
    docker cp $dbFile "${dbId}:/tmp/$dbTmp" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not stage the database archive.' }
    docker cp $mediaFile "${backendId}:/tmp/$mediaTmp" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not stage the media archive.' }
    docker exec $dbId pg_restore --clean --if-exists --no-owner --no-privileges --exit-on-error --single-transaction -U $values.DB_USERNAME -d $values.POSTGRES_DB "/tmp/$dbTmp"
    if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL staging restore failed.' }
    # docker exec cannot run in a stopped container; start the backend after restoring DB,
    # then extract through its persistent media-volume mount.
    docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging start backend | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not start the backend for media restore.' }
    $mediaDeadline = (Get-Date).AddMinutes(2)
    do {
        $runningBackend = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q backend).Trim()
        $backendHealth = if ($runningBackend) { (& docker inspect --format '{{.State.Health.Status}}' $runningBackend).Trim() } else { 'missing' }
        if ($backendHealth -eq 'healthy') { break }
        Start-Sleep -Seconds 3
    } while ((Get-Date) -lt $mediaDeadline)
    if ($backendHealth -ne 'healthy') { throw 'Backend did not become healthy for media restore.' }
    docker exec $runningBackend tar -xzf "/tmp/$mediaTmp" -C /var/lib/mocgia/media
    if ($LASTEXITCODE -ne 0) { throw 'Managed-media staging restore failed.' }
} finally {
    try { docker exec $dbId rm -f "/tmp/$dbTmp" 2>$null | Out-Null } catch { }
    # The backend is intentionally stopped during restore; restart it before cleaning its temp archive.
    docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging start backend frontend | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Restore finished, but the staging application containers could not be restarted.' }
    try {
        $runningBackend = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q backend).Trim()
        if ($runningBackend) { docker exec $runningBackend rm -f "/tmp/$mediaTmp" 2>$null | Out-Null }
    } catch { }
    Pop-Location
}
$restoreDeadline = (Get-Date).AddMinutes(3)
do {
    $unhealthy = @()
    foreach ($service in @('db','backend','frontend','caddy','mailpit')) {
        $id = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q $service).Trim()
        if (-not $id) { $unhealthy += "$service (not running)"; continue }
        $state = (& docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' $id).Trim()
        if ($state -ne 'healthy') { $unhealthy += "$service ($state)" }
    }
    if ($unhealthy.Count -eq 0) { break }
    Start-Sleep -Seconds 3
} while ((Get-Date) -lt $restoreDeadline)
if ($unhealthy.Count -gt 0) { throw "Restore completed, but staging health checks failed: $($unhealthy -join ', ')." }
Write-Output 'MG-023A staging database and managed media were restored from the verified backup.'
