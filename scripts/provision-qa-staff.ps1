[CmdletBinding()]
param(
    [string]$DbUrl = 'jdbc:postgresql://127.0.0.1:5432/mg018b_qa4',
    [string]$DbUsername = 'mg018b_app',
    [string]$DbPassword = $env:MG018B_QA_DB_PASSWORD,
    [string]$JwtSecret = $env:MG018B_QA_JWT_SECRET
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$backendRoot = Join-Path $repoRoot 'backend'
if ([string]::IsNullOrWhiteSpace($DbPassword)) {
    $passwordFile = Join-Path $env:TEMP 'mg018b_qa_pass.tmp'
    if (Test-Path -LiteralPath $passwordFile) { $DbPassword = (Get-Content -LiteralPath $passwordFile -Raw).Trim() }
}
if ([string]::IsNullOrWhiteSpace($DbPassword)) { throw 'Set MG018B_QA_DB_PASSWORD or provide the existing local QA password file.' }

$old = @{}
foreach ($name in 'SPRING_PROFILES_ACTIVE','SPRING_MAIN_WEB_APPLICATION_TYPE','DB_URL','DB_USERNAME','DB_PASSWORD','AUTH_JWT_SECRET','MG018F_PROVISION_STAFF') { $old[$name] = [Environment]::GetEnvironmentVariable($name) }
try {
    $env:SPRING_PROFILES_ACTIVE = 'local,demo'
    $env:SPRING_MAIN_WEB_APPLICATION_TYPE = 'none'
    $env:DB_URL = $DbUrl
    $env:DB_USERNAME = $DbUsername
    $env:DB_PASSWORD = $DbPassword
    if (-not [string]::IsNullOrWhiteSpace($JwtSecret)) { $env:AUTH_JWT_SECRET = $JwtSecret }
    $env:MG018F_PROVISION_STAFF = 'true'
    & (Join-Path $backendRoot 'mvnw.cmd') -f (Join-Path $backendRoot 'pom.xml') -DskipTests spring-boot:run '-Dspring-boot.run.arguments=--mg018f.provision-staff=true,--spring.main.web-application-type=none'
    if ($LASTEXITCODE -ne 0) { throw "Provisioning failed with exit code $LASTEXITCODE." }
} finally {
    foreach ($name in $old.Keys) { [Environment]::SetEnvironmentVariable($name, $old[$name]) }
}
