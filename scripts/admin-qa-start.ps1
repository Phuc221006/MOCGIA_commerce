[CmdletBinding()]
param(
    [string]$DbUrl = $env:MG017C_DB_URL,
    [string]$DbUsername = $env:MG017C_DB_USERNAME,
    [string]$DbPassword = $env:MG017C_DB_PASSWORD,
    [string]$JwtSecret = $env:MG017C_JWT_SECRET,
    [string]$BootstrapToken = $env:MG017C_BOOTSTRAP_TOKEN,
    [int]$Port = 8081,
    [string]$FrontendOrigin = 'http://localhost:3001'
)

$required = @{
    MG017C_DB_URL = $DbUrl
    MG017C_DB_USERNAME = $DbUsername
    MG017C_DB_PASSWORD = $DbPassword
    MG017C_JWT_SECRET = $JwtSecret
    MG017C_BOOTSTRAP_TOKEN = $BootstrapToken
}
foreach ($name in $required.Keys) {
    if ([string]::IsNullOrWhiteSpace($required[$name])) {
        throw "$name must be supplied outside Git."
    }
}

$backendRoot = Join-Path $PSScriptRoot '..\backend'
$jar = Get-ChildItem (Join-Path $backendRoot 'target\commerce-*.jar') |
    Where-Object { $_.Name -notmatch '-plain\.jar$' } |
    Select-Object -First 1
if ($null -eq $jar) { throw 'Build the backend first with: backend\mvnw.cmd package -DskipTests' }

$env:SPRING_PROFILES_ACTIVE = 'local'
$env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration/schema,classpath:db/migration/demo'
$env:AUTH_ALLOWED_ORIGINS = $FrontendOrigin
$env:DB_URL = $DbUrl
$env:DB_USERNAME = $DbUsername
$env:DB_PASSWORD = $DbPassword
$env:AUTH_JWT_SECRET = $JwtSecret
$env:ADMIN_BOOTSTRAP_TOKEN = $BootstrapToken
$env:SERVER_PORT = $Port

$logDir = Join-Path $backendRoot '.coordination'
New-Item -ItemType Directory -Force $logDir | Out-Null
$process = Start-Process -FilePath "$env:JAVA_HOME\bin\java.exe" `
    -ArgumentList '-jar', $jar.FullName `
    -WorkingDirectory $backendRoot `
    -RedirectStandardOutput (Join-Path $logDir 'admin-qa-backend.log') `
    -RedirectStandardError (Join-Path $logDir 'admin-qa-backend.err') `
    -PassThru

Write-Output "Admin QA backend: http://127.0.0.1:$Port"
Write-Output "PID: $($process.Id)"
Write-Output 'MFA bootstrap token and database credentials remain external; no credentials are printed.'
