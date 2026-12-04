[CmdletBinding()]
param(
    [string]$DbUrl = $env:MG017C_DB_URL,
    [string]$DbUsername = $env:MG017C_DB_USERNAME,
    [string]$DbPassword = $env:MG017C_DB_PASSWORD,
    [string]$JwtSecret = $env:MG017C_JWT_SECRET,
    [string]$BootstrapToken = $env:MG017C_BOOTSTRAP_TOKEN,
    [string]$FrontendPath = (Join-Path $PSScriptRoot '..\mocgia-commerce-mg-017b\frontend'),
    [int]$BackendPort = 8081,
    [int]$AdminPort = 3005
)

$required = @{
    MG017C_DB_URL = $DbUrl
    MG017C_DB_USERNAME = $DbUsername
    MG017C_DB_PASSWORD = $DbPassword
    MG017C_JWT_SECRET = $JwtSecret
    MG017C_BOOTSTRAP_TOKEN = $BootstrapToken
}
foreach ($name in $required.Keys) {
    if ([string]::IsNullOrWhiteSpace($required[$name])) { throw "$name must be supplied outside Git." }
}
if (-not (Test-Path (Join-Path $FrontendPath 'package.json'))) {
    throw "Frontend worktree not found: $FrontendPath"
}

$backendPath = Join-Path $PSScriptRoot 'backend'
$jar = Get-ChildItem (Join-Path $backendPath 'target\commerce-*.jar') |
    Where-Object { $_.Name -notmatch '-plain\.jar$' } |
    Select-Object -First 1
if ($null -eq $jar) { throw 'Build backend first: backend\mvnw.cmd package -DskipTests' }

$java = (Get-Command java.exe -ErrorAction SilentlyContinue).Source
if ([string]::IsNullOrWhiteSpace($java) -and $env:JAVA_HOME) { $java = Join-Path $env:JAVA_HOME 'bin\java.exe' }
if ([string]::IsNullOrWhiteSpace($java)) { throw 'Java 21 is required on PATH or JAVA_HOME.' }
$node = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
if ([string]::IsNullOrWhiteSpace($node)) { throw 'Node.js is required on PATH.' }
$nextBin = Join-Path $FrontendPath 'node_modules\next\dist\bin\next'
if (-not (Test-Path $nextBin)) { throw 'Frontend dependencies are not installed.' }

$listen = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue
if ($listen.LocalPort -contains $BackendPort) { throw "Backend port $BackendPort is already in use." }
if ($listen.LocalPort -contains $AdminPort) { throw "Admin port $AdminPort is already in use." }

$env:SPRING_PROFILES_ACTIVE = 'local,demo'
$env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration/schema,classpath:db/migration/demo'
$env:AUTH_ALLOWED_ORIGINS = "http://localhost:3001,http://localhost:$AdminPort"
$env:DB_URL = $DbUrl
$env:DB_USERNAME = $DbUsername
$env:DB_PASSWORD = $DbPassword
$env:AUTH_JWT_SECRET = $JwtSecret
$env:ADMIN_BOOTSTRAP_TOKEN = $BootstrapToken
$env:SERVER_PORT = $BackendPort
$env:NEXT_PUBLIC_API_BASE_URL = "http://localhost:$BackendPort"

$logDir = Join-Path $PSScriptRoot '.coordination\mg017c-demo'
New-Item -ItemType Directory -Force $logDir | Out-Null
$backend = Start-Process -FilePath $java -ArgumentList '-jar', $jar.FullName `
    -WorkingDirectory $backendPath `
    -RedirectStandardOutput (Join-Path $logDir 'backend.log') `
    -RedirectStandardError (Join-Path $logDir 'backend.err') `
    -PassThru
$frontend = Start-Process -FilePath $node -ArgumentList $nextBin, 'start', '-p', $AdminPort `
    -WorkingDirectory $FrontendPath `
    -RedirectStandardOutput (Join-Path $logDir 'admin-frontend.log') `
    -RedirectStandardError (Join-Path $logDir 'admin-frontend.err') `
    -PassThru

Write-Output "Storefront (existing): http://localhost:3001"
Write-Output "Admin: http://localhost:$AdminPort"
Write-Output "Backend: http://localhost:$BackendPort"
Write-Output "Backend PID: $($backend.Id); Admin frontend PID: $($frontend.Id)"
Write-Output "Database: $DbUrl (credentials remain external and are not printed)"
Write-Output 'Profiles: local,demo; Flyway locations: schema,demo'
