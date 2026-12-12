[CmdletBinding()]
param(
    [string]$DbPassword = $env:MG018B_QA_DB_PASSWORD,
    [string]$DbUrl = 'jdbc:postgresql://127.0.0.1:5432/mg018b_qa4',
    [string]$DbUsername = 'mg018b_app',
    [string]$Jdk21Home = 'C:\Program Files\Java\jdk-21.0.10',
    [int]$BackendPort = 8083,
    [int]$FrontendPort = 3006
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$backendRoot = Join-Path $root 'backend'
$frontendRoot = Join-Path $root 'frontend'
$container = 'mocgia-dev-postgres-1'
$passwordFile = Join-Path $env:TEMP 'mg018b_qa_pass.tmp'
if ([string]::IsNullOrWhiteSpace($DbPassword) -and (Test-Path -LiteralPath $passwordFile)) {
    $DbPassword = (Get-Content -LiteralPath $passwordFile -Raw).Trim()
}
if ([string]::IsNullOrWhiteSpace($DbPassword)) { throw 'Set MG018B_QA_DB_PASSWORD or keep the existing local QA password file.' }
$java = Join-Path $Jdk21Home 'bin\java.exe'
if (-not (Test-Path -LiteralPath $java)) { throw "JDK 21 not found at $Jdk21Home." }
$previousErrorAction = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$javaVersion = (& $java -version 2>&1 | Out-String)
$ErrorActionPreference = $previousErrorAction
if ($javaVersion -notmatch 'version "21\.') { throw 'JDK 21 is required.' }

function Wait-Port([int]$Port, [int]$Seconds = 60) {
    $deadline = (Get-Date).AddSeconds($Seconds)
    do {
        if (Test-NetConnection 127.0.0.1 -Port $Port -InformationLevel Quiet) { return }
        Start-Sleep -Seconds 2
    } while ((Get-Date) -lt $deadline)
    throw "Timed out waiting for port $Port."
}

function Get-Listener([int]$Port) {
    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
}

$state = docker inspect $container --format '{{.State.Running}}' 2>$null
if ($state -ne 'true') {
    docker start $container | Out-Null
}
Wait-Port 5432 60
if (-not (docker exec $container pg_isready -U mocgia -d mocgia 2>$null | Select-String 'accepting connections')) { throw 'PostgreSQL did not become ready.' }

$logDir = Join-Path $backendRoot '.coordination\runtime'
New-Item -ItemType Directory -Force $logDir | Out-Null
$old = @{}
foreach ($name in 'JAVA_HOME','SPRING_PROFILES_ACTIVE','SPRING_FLYWAY_LOCATIONS','DB_URL','DB_USERNAME','DB_PASSWORD','AUTH_ALLOWED_ORIGINS','ADMIN_MEDIA_PUBLIC_BASE_URL','SERVER_PORT','NEXT_PUBLIC_API_BASE_URL','NEXT_PUBLIC_PAYMENT_SIMULATOR_ENABLED') { $old[$name] = [Environment]::GetEnvironmentVariable($name) }
try {
    $env:JAVA_HOME = $Jdk21Home
    $env:SPRING_PROFILES_ACTIVE = 'local,demo'
    $env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration/schema,classpath:db/migration/demo'
    $env:DB_URL = $DbUrl
    $env:DB_USERNAME = $DbUsername
    $env:DB_PASSWORD = $DbPassword
    $env:AUTH_ALLOWED_ORIGINS = "http://127.0.0.1:$FrontendPort,http://localhost:$FrontendPort"
    $env:ADMIN_MEDIA_PUBLIC_BASE_URL = "http://127.0.0.1:$BackendPort/api/v1/admin/media/assets"
    $env:SERVER_PORT = $BackendPort
    $env:NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:$BackendPort"
    $env:NEXT_PUBLIC_PAYMENT_SIMULATOR_ENABLED = 'true'

    if (-not (Get-Listener $BackendPort)) {
        $jar = Get-ChildItem (Join-Path $backendRoot 'target\commerce-*.jar') | Where-Object { $_.Name -notmatch '-plain\.jar$' } | Select-Object -First 1
        if ($null -eq $jar) { throw 'Backend JAR missing; run backend\mvnw.cmd -f backend\pom.xml package first.' }
        $p = Start-Process -FilePath $java -ArgumentList '-jar', $jar.FullName -WorkingDirectory $backendRoot -RedirectStandardOutput (Join-Path $logDir 'backend.log') -RedirectStandardError (Join-Path $logDir 'backend.err') -PassThru
        Write-Output "Backend started: PID $($p.Id)"
    }
    Wait-Port $BackendPort 90
    $health = Invoke-WebRequest "http://127.0.0.1:$BackendPort/api/v1/products?page=1&pageSize=1" -UseBasicParsing -TimeoutSec 10
    if ($health.StatusCode -ne 200) { throw "Backend catalog health returned HTTP $($health.StatusCode)." }

    if (-not (Get-Listener $FrontendPort)) {
        # NEXT_PUBLIC_API_BASE_URL is embedded at build time by Next.js. Build
        # after setting it so a stale bundle cannot fall back to port 8081.
        Push-Location $frontendRoot
        try {
            npm.cmd run build
            if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
        } finally {
            Pop-Location
        }
        $p = Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','start','--','-p',$FrontendPort -WorkingDirectory $frontendRoot -RedirectStandardOutput (Join-Path $logDir 'frontend.log') -RedirectStandardError (Join-Path $logDir 'frontend.err') -PassThru
        Write-Output "Frontend started: PID $($p.Id)"
    }
    Wait-Port $FrontendPort 60
    $page = Invoke-WebRequest "http://127.0.0.1:$FrontendPort/admin/login" -UseBasicParsing -TimeoutSec 10
    if ($page.StatusCode -ne 200) { throw "Admin frontend returned HTTP $($page.StatusCode)." }
    Write-Output "PostgreSQL: 127.0.0.1:5432/$DbUsername database mg018b_qa4"
    Write-Output "Backend: http://127.0.0.1:$BackendPort"
    Write-Output "Admin: http://127.0.0.1:$FrontendPort/admin/login"
} finally {
    foreach ($name in $old.Keys) { [Environment]::SetEnvironmentVariable($name, $old[$name]) }
}
