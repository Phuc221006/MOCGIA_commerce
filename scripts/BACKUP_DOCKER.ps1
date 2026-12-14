[CmdletBinding()]
param([string]$Destination)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envPath = Join-Path $root '.env.staging'
$composePath = Join-Path $root 'compose.staging.yaml'
$project = 'mocgia-mg023a'
if (-not (Test-Path -LiteralPath $envPath)) { throw 'Run scripts/START_DOCKER.ps1 first to create the isolated staging configuration.' }
$values = @{}
foreach ($line in Get-Content -LiteralPath $envPath) { if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$') { $values[$matches[1]] = $matches[2] } }
if ($values.POSTGRES_DB -ne 'mocgia_staging') { throw 'Backup helper is restricted to the MG-023A staging database.' }
if (-not $Destination) { $Destination = Join-Path $env:USERPROFILE 'Documents\MocGiaBackups' }
$backupDir = Join-Path $Destination ('mg023a-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
if ($env:OS -eq 'Windows_NT') {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
    & icacls.exe $backupDir /inheritance:r /grant:r "${identity}:(OI)(CI)(F)" *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Could not restrict backup directory permissions.' }
}
$dbId = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q db).Trim()
$backendId = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q backend).Trim()
if (-not $dbId -or -not $backendId) { throw 'The MG-023A database and backend must be running before backup.' }
$nonce = [Guid]::NewGuid().ToString('N')
$dbTmp = "mg023a-$nonce.dump"
$mediaTmp = "mg023a-$nonce.tar.gz"
$dbFile = Join-Path $backupDir 'database.dump'
$mediaFile = Join-Path $backupDir 'media.tar.gz'
try {
    docker exec $dbId pg_dump -Fc -U $values.DB_USERNAME -d $values.POSTGRES_DB -f "/tmp/$dbTmp"
    if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL staging backup failed.' }
    docker cp "${dbId}:/tmp/$dbTmp" $dbFile | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not copy the database backup from its container.' }
    docker exec $backendId tar -czf "/tmp/$mediaTmp" -C /var/lib/mocgia/media .
    if ($LASTEXITCODE -ne 0) { throw 'Managed-media staging backup failed.' }
    docker cp "${backendId}:/tmp/$mediaTmp" $mediaFile | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not copy the media backup from its container.' }
    $manifest = [ordered]@{
        createdAt = (Get-Date).ToUniversalTime().ToString('o')
        stack = $project
        database = $values.POSTGRES_DB
        databaseFile = 'database.dump'
        databaseSha256 = (Get-FileHash -Algorithm SHA256 -LiteralPath $dbFile).Hash
        mediaFile = 'media.tar.gz'
        mediaSha256 = (Get-FileHash -Algorithm SHA256 -LiteralPath $mediaFile).Hash
    }
    [IO.File]::WriteAllText((Join-Path $backupDir 'manifest.json'), ($manifest | ConvertTo-Json -Depth 4), [Text.UTF8Encoding]::new($false))
    Write-Output "Backup completed: $backupDir"
    Write-Output 'Database and managed media were captured; secret configuration was not included.'
} finally {
    docker exec $dbId rm -f "/tmp/$dbTmp" 2>$null | Out-Null
    docker exec $backendId rm -f "/tmp/$mediaTmp" 2>$null | Out-Null
}
