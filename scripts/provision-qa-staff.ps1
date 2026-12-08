[CmdletBinding()]
param(
    [string]$DbUrl = 'jdbc:postgresql://127.0.0.1:5432/mg018b_qa4',
    [string]$DbUsername = 'mg018b_app',
    [string]$DbPassword = $env:MG018B_QA_DB_PASSWORD,
    [string]$JwtSecret = $env:MG018B_QA_JWT_SECRET,
    [string]$Jdk21Home = 'C:\Program Files\Java\jdk-21.0.10'
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$backendRoot = Join-Path $repoRoot 'backend'
$jar = Get-ChildItem (Join-Path $backendRoot 'target\commerce-*.jar') |
    Where-Object { $_.Name -notmatch '-plain\.jar$' } | Select-Object -First 1
if ($null -eq $jar) { throw 'Executable backend JAR is missing. Build backend\mvnw.cmd -f backend\pom.xml -DskipTests package before provisioning.' }
$java = Join-Path $Jdk21Home 'bin\java.exe'
if (-not (Test-Path -LiteralPath $java)) { throw "JDK 21 not found at $Jdk21Home. Pass -Jdk21Home with the approved JDK 21 installation path." }
$previousErrorAction = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$javaVersion = (& $java -version 2>&1 | Out-String)
$ErrorActionPreference = $previousErrorAction
if ($javaVersion -notmatch 'version "21\.') { throw "JDK 21 is required; selected runtime was not JDK 21." }
if ([string]::IsNullOrWhiteSpace($DbPassword)) {
    $passwordFile = Join-Path $env:TEMP 'mg018b_qa_pass.tmp'
    if (Test-Path -LiteralPath $passwordFile) { $DbPassword = (Get-Content -LiteralPath $passwordFile -Raw).Trim() }
}
if ([string]::IsNullOrWhiteSpace($DbPassword)) { throw 'Set MG018B_QA_DB_PASSWORD or provide the existing local QA password file.' }
$dbUri = [Uri]($DbUrl -replace '^jdbc:', '')
$dbPort = if ($dbUri.IsDefaultPort) { 5432 } else { $dbUri.Port }
if (-not (Test-NetConnection $dbUri.Host -Port $dbPort -InformationLevel Quiet)) { throw "PostgreSQL is not reachable at $($dbUri.Host):$dbPort." }

$old = @{}
foreach ($name in 'JAVA_HOME','SPRING_PROFILES_ACTIVE','SPRING_MAIN_WEB_APPLICATION_TYPE','SPRING_FLYWAY_LOCATIONS','DB_URL','DB_USERNAME','DB_PASSWORD','AUTH_JWT_SECRET','MG018F_PROVISION_STAFF') { $old[$name] = [Environment]::GetEnvironmentVariable($name) }
try {
    $env:JAVA_HOME = $Jdk21Home
    $env:SPRING_PROFILES_ACTIVE = 'local,demo'
    $env:SPRING_MAIN_WEB_APPLICATION_TYPE = 'none'
    $env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration/schema,classpath:db/migration/demo'
    $env:DB_URL = $DbUrl
    $env:DB_USERNAME = $DbUsername
    $env:DB_PASSWORD = $DbPassword
    if (-not [string]::IsNullOrWhiteSpace($JwtSecret)) { $env:AUTH_JWT_SECRET = $JwtSecret }
    $env:MG018F_PROVISION_STAFF = 'true'
    & $java -jar $jar.FullName --mg018f.provision-staff=true --spring.main.web-application-type=none
    if ($LASTEXITCODE -ne 0) { throw "Provisioning failed with exit code $LASTEXITCODE." }
} finally {
    foreach ($name in $old.Keys) { [Environment]::SetEnvironmentVariable($name, $old[$name]) }
}
