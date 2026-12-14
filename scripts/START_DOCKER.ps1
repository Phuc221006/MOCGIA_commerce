[CmdletBinding()]

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envPath = Join-Path $root '.env.staging'
$composePath = Join-Path $root 'compose.staging.yaml'
$project = 'mocgia-mg023a'

function New-RandomToken([int]$Bytes = 48) {
    $buffer = New-Object byte[] $Bytes
    $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $generator.GetBytes($buffer) } finally { $generator.Dispose() }
    # AuthSecurity uses Java's standard Base64 decoder (not the URL-safe variant).
    return [Convert]::ToBase64String($buffer)
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker CLI was not found.' }
docker info *> $null
if ($LASTEXITCODE -ne 0) { throw 'Docker Desktop is not running. Start Docker Desktop and retry.' }
docker compose version *> $null
if ($LASTEXITCODE -ne 0) { throw 'Docker Compose v2 is required.' }

if (-not (Test-Path -LiteralPath $envPath)) {
    $dbPassword = New-RandomToken 36
    $jwtSecret = New-RandomToken 48
    $bootstrapToken = New-RandomToken 32
    $settings = @(
        'POSTGRES_DB=mocgia_staging'
        'DB_USERNAME=mocgia_app'
        "DB_PASSWORD=$dbPassword"
        "AUTH_JWT_SECRET=$jwtSecret"
        "ADMIN_BOOTSTRAP_TOKEN=$bootstrapToken"
        'PUBLIC_BASE_URL=https://localhost:8443'
        'CADDY_SITE_ADDRESS=https://localhost:8443'
        'STAGING_BIND=127.0.0.1'
        'STAGING_HTTP_PORT=8088'
        'STAGING_HTTPS_PORT=8443'
        'STAGING_MAILPIT_PORT=8029'
        'SMTP_HOST=mailpit'
        'SMTP_PORT=1025'
        'SMTP_USERNAME='
        'SMTP_PASSWORD='
        'SMTP_HELO_HOST=mocgia-staging.local'
        'SMTP_FROM=no-reply@mocgia.local'
        'SMTP_AUTH=false'
        'SMTP_STARTTLS_ENABLE=false'
        'SMTP_STARTTLS_REQUIRED=false'
        'SMTP_CONNECTION_TIMEOUT_MS=5000'
        'SMTP_READ_TIMEOUT_MS=5000'
        'SMTP_WRITE_TIMEOUT_MS=5000'
        'OPENAPI_ENABLED=false'
    )
    [IO.File]::WriteAllLines($envPath, $settings, [Text.UTF8Encoding]::new($false))
    if ($IsWindows -or $env:OS -eq 'Windows_NT') {
        $identity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
        & icacls.exe $envPath /inheritance:r /grant:r "${identity}:(F)" *> $null
        if ($LASTEXITCODE -ne 0) { throw 'Could not restrict .env.staging permissions to the current Windows user.' }
    }
    $dbPassword = $null; $jwtSecret = $null; $bootstrapToken = $null; $settings = $null
    Write-Output 'Created .env.staging with generated local secrets and user-only file permissions.'
}

$settingsMap = @{}
foreach ($line in Get-Content -LiteralPath $envPath) {
    if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$') { $settingsMap[$matches[1]] = $matches[2] }
}
foreach ($required in @('POSTGRES_DB','DB_USERNAME','DB_PASSWORD','AUTH_JWT_SECRET','ADMIN_BOOTSTRAP_TOKEN','PUBLIC_BASE_URL','SMTP_HOST')) {
    if ([string]::IsNullOrWhiteSpace([string]$settingsMap[$required])) { throw "Required setting $required is missing from .env.staging." }
}
if ($settingsMap.PUBLIC_BASE_URL.TrimEnd('/') -ne $settingsMap.PUBLIC_BASE_URL) { throw 'PUBLIC_BASE_URL must not end with a slash.' }

# Reuse this Windows user's DPAPI-protected Google client ID and secret when present.
# The staging callback is derived from PUBLIC_BASE_URL; secrets are passed to Compose only in process memory.
$oauthPath = Join-Path $env:LOCALAPPDATA 'MocGia\Commerce\google-oauth.dpapi.json'
$savedOAuth = @{}
if ($env:GOOGLE_OAUTH_CLIENT_ID) { $savedOAuth.GOOGLE_OAUTH_CLIENT_ID = $env:GOOGLE_OAUTH_CLIENT_ID }
if ($env:GOOGLE_OAUTH_CLIENT_SECRET) { $savedOAuth.GOOGLE_OAUTH_CLIENT_SECRET = $env:GOOGLE_OAUTH_CLIENT_SECRET }
if ($env:GOOGLE_OAUTH_REDIRECT_URI) { $savedOAuth.GOOGLE_OAUTH_REDIRECT_URI = $env:GOOGLE_OAUTH_REDIRECT_URI }
if ((-not $env:GOOGLE_OAUTH_CLIENT_ID -or -not $env:GOOGLE_OAUTH_CLIENT_SECRET) -and (Test-Path -LiteralPath $oauthPath)) {
    try {
        Add-Type -AssemblyName System.Security -ErrorAction Stop
        $encrypted = [IO.File]::ReadAllBytes($oauthPath)
        $decrypted = [Security.Cryptography.ProtectedData]::Unprotect([byte[]]$encrypted, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
        $oauth = [Text.Encoding]::UTF8.GetString([byte[]]$decrypted) | ConvertFrom-Json -ErrorAction Stop
        if (-not $env:GOOGLE_OAUTH_CLIENT_ID) { $savedOAuth.GOOGLE_OAUTH_CLIENT_ID = [string]$oauth.clientId }
        if (-not $env:GOOGLE_OAUTH_CLIENT_SECRET) { $savedOAuth.GOOGLE_OAUTH_CLIENT_SECRET = [string]$oauth.clientSecret }
        $decrypted = $null; $encrypted = $null; $oauth = $null
    } catch {
        Write-Warning 'Could not load the optional DPAPI Google OAuth configuration. Password/customer email login remains available; set Google OAuth process environment variables if needed.'
    }
}
$oauthNames = @('GOOGLE_OAUTH_CLIENT_ID','GOOGLE_OAUTH_CLIENT_SECRET','GOOGLE_OAUTH_REDIRECT_URI')
$previousOAuth = @{}
foreach ($name in $oauthNames) { $previousOAuth[$name] = [Environment]::GetEnvironmentVariable($name) }
try {
    foreach ($name in $oauthNames) {
        if ($savedOAuth.ContainsKey($name)) { [Environment]::SetEnvironmentVariable($name, [string]$savedOAuth[$name]) }
    }
    if (-not $env:GOOGLE_OAUTH_REDIRECT_URI) {
        $env:GOOGLE_OAUTH_REDIRECT_URI = $settingsMap.PUBLIC_BASE_URL.TrimEnd('/') + '/api/v1/auth/google/callback'
    }
    if (-not $env:GOOGLE_OAUTH_CLIENT_ID -or -not $env:GOOGLE_OAUTH_CLIENT_SECRET) {
        Write-Warning 'Google OAuth is not configured in this process. Configure its client in .env.staging or register process-level Google OAuth variables.'
    }
    Push-Location $root
    try {
        docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging config --quiet
        if ($LASTEXITCODE -ne 0) { throw 'Docker Compose configuration is invalid.' }
        docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging up -d --build
        if ($LASTEXITCODE -ne 0) { throw 'Docker staging startup failed. Existing local runtime was not stopped.' }

        $deadline = (Get-Date).AddMinutes(7)
        $services = @('db','mailpit','backend','frontend','caddy')
        do {
            $unhealthy = @()
            foreach ($service in $services) {
                $id = (& docker compose --project-name $project --env-file $envPath -f $composePath --profile local-staging ps -q $service).Trim()
                if (-not $id) { $unhealthy += "$service (not created)"; continue }
                $state = (& docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' $id).Trim()
                if ($state -ne 'healthy') { $unhealthy += "$service ($state)" }
            }
            if ($unhealthy.Count -eq 0) { break }
            Start-Sleep -Seconds 5
        } while ((Get-Date) -lt $deadline)
        if ($unhealthy.Count -gt 0) { throw "Staging health check timed out: $($unhealthy -join ', '). Inspect with docker compose logs." }
        $origin = $settingsMap.PUBLIC_BASE_URL.TrimEnd('/')
        $status = (& curl.exe --silent --show-error --insecure --output NUL --write-out '%{http_code}' ($origin + '/healthz')).Trim()
        if ($LASTEXITCODE -ne 0 -or $status -ne '200') { throw 'Caddy same-origin HTTPS health endpoint did not return HTTP 200.' }
        Write-Output 'Docker staging is healthy: db, backend, frontend, caddy, mailpit.'
        Write-Output "Storefront: $origin/"
        Write-Output "Admin Portal: $origin/admin/login"
        Write-Output 'Backend API is same-origin at /api; database is private to the Compose data network.'
        Write-Output 'For Google OAuth, register the callback URI shown by .env.staging PUBLIC_BASE_URL plus /api/v1/auth/google/callback.'
    } finally { Pop-Location }
} finally {
    foreach ($name in $oauthNames) { [Environment]::SetEnvironmentVariable($name, $previousOAuth[$name]) }
    $savedOAuth.Clear(); $previousOAuth.Clear()
}
