[CmdletBinding()]
param([switch]$Build)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if ($Build) {
    & (Join-Path $PSScriptRoot 'STOP.ps1')
    Push-Location (Join-Path $root 'backend')
    try { & .\mvnw.cmd package -DskipTests; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
    finally { Pop-Location }
}
$oauthPath = Join-Path $env:LOCALAPPDATA 'MocGia\Commerce\google-oauth.dpapi.json'
$oauthVariables = @('GOOGLE_OAUTH_CLIENT_ID','GOOGLE_OAUTH_CLIENT_SECRET','GOOGLE_OAUTH_REDIRECT_URI','PUBLIC_BASE_URL')
$oauthOriginal = @{}
foreach ($name in $oauthVariables) { $oauthOriginal[$name] = [Environment]::GetEnvironmentVariable($name) }
try {
    $file = $null
    if (Test-Path -LiteralPath $oauthPath) {
        try { Add-Type -AssemblyName System.Security -ErrorAction Stop } catch {
            throw "DPAPI assembly load failed. Error type: $($_.Exception.GetType().FullName). $($_.Exception.Message)"
        }
        try { $null = [Security.Cryptography.ProtectedData].Assembly } catch {
            throw "DPAPI ProtectedData type is unavailable. Error type: $($_.Exception.GetType().FullName). $($_.Exception.Message)"
        }
        try { $bytes = [IO.File]::ReadAllBytes($oauthPath) } catch {
            throw "OAuth credential file is unreadable (path/permissions). Error type: $($_.Exception.GetType().FullName). $($_.Exception.Message)"
        }
        if ($bytes.Length -lt 32) { throw "OAuth credential file is truncated or corrupt (only $($bytes.Length) bytes). Re-run CONFIGURE_GOOGLE.ps1 to replace it." }
        try {
            $plain = [Security.Cryptography.ProtectedData]::Unprotect([byte[]]$bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
        } catch [System.Security.Cryptography.CryptographicException] {
            throw "DPAPI could not decrypt OAuth credentials for this Windows user (CurrentUser scope). Error: $($_.Exception.Message)"
        } catch {
            throw "DPAPI unprotect failed. Error type: $($_.Exception.GetType().FullName). $($_.Exception.Message)"
        }
        try {
            $jsonText = [Text.Encoding]::UTF8.GetString([byte[]]$plain)
            $file = $jsonText | ConvertFrom-Json -ErrorAction Stop
            foreach ($key in @('clientId','clientSecret','redirectUri','publicBaseUrl')) {
                if ([string]::IsNullOrWhiteSpace([string]$file.$key)) { throw "OAuth credential payload lacks required field '$key'." }
            }
        } catch {
            throw "OAuth credential payload is corrupt or invalid JSON. Error type: $($_.Exception.GetType().FullName). $($_.Exception.Message)"
        } finally { $plain = $null; $jsonText = $null; $bytes = $null }
    }
    foreach ($name in $oauthVariables) {
        if (-not [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name))) { continue }
        if ($file) {
            $property = switch ($name) {
                'GOOGLE_OAUTH_CLIENT_ID' { 'clientId' }
                'GOOGLE_OAUTH_CLIENT_SECRET' { 'clientSecret' }
                'GOOGLE_OAUTH_REDIRECT_URI' { 'redirectUri' }
                'PUBLIC_BASE_URL' { 'publicBaseUrl' }
            }
            [Environment]::SetEnvironmentVariable($name, [string]$file.$property)
        }
    }
    if ([string]::IsNullOrWhiteSpace($env:GOOGLE_OAUTH_CLIENT_ID) -or [string]::IsNullOrWhiteSpace($env:GOOGLE_OAUTH_CLIENT_SECRET) -or [string]::IsNullOrWhiteSpace($env:GOOGLE_OAUTH_REDIRECT_URI)) {
        throw 'Google OAuth credentials are unavailable. Run .\scripts\CONFIGURE_GOOGLE.ps1 once or set GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET and GOOGLE_OAUTH_REDIRECT_URI in the environment.'
    }
    & (Join-Path $PSScriptRoot 'START_ALL_DEMO.ps1')
} finally {
    foreach ($name in $oauthVariables) { [Environment]::SetEnvironmentVariable($name, $oauthOriginal[$name]) }
}
