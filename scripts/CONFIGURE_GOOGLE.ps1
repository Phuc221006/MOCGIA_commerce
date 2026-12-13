[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$entropy = $null
try { Add-Type -AssemblyName System.Security -ErrorAction Stop } catch {
    throw "Windows DPAPI assembly System.Security could not be loaded ($($_.Exception.GetType().Name)). Use Windows PowerShell 5.1 or PowerShell 7 with the Windows compatibility assembly."
}
try { $null = [Security.Cryptography.ProtectedData].Assembly } catch {
    throw "DPAPI type ProtectedData is unavailable after loading System.Security ($($_.Exception.GetType().Name))."
}
$storeDirectory = Join-Path $env:LOCALAPPDATA 'MocGia\Commerce'
$storePath = Join-Path $storeDirectory 'google-oauth.dpapi.json'
$clientId = Read-Host 'Google OAuth Web Client ID'
if ([string]::IsNullOrWhiteSpace($clientId)) { throw 'Google OAuth Client ID is required.' }
$secretSecure = Read-Host 'Google OAuth Client Secret' -AsSecureString
if ($secretSecure.Length -lt 1) { throw 'Google OAuth Client Secret is required.' }
$secret = [System.Net.NetworkCredential]::new('', $secretSecure).Password
$callback = Read-Host 'Callback URI [http://127.0.0.1:8083/api/v1/auth/google/callback]'
if ([string]::IsNullOrWhiteSpace($callback)) { $callback = 'http://127.0.0.1:8083/api/v1/auth/google/callback' }
$publicBase = Read-Host 'Public base URL [http://127.0.0.1:3006]'
if ([string]::IsNullOrWhiteSpace($publicBase)) { $publicBase = 'http://127.0.0.1:3006' }
if (-not [uri]::IsWellFormedUriString($callback, [UriKind]::Absolute) -or -not [uri]::IsWellFormedUriString($publicBase, [UriKind]::Absolute)) { throw 'Callback and public base must be absolute URIs.' }

$payload = [ordered]@{ clientId = $clientId; clientSecret = $secret; redirectUri = $callback; publicBaseUrl = $publicBase } | ConvertTo-Json -Compress
$plainBytes = [Text.Encoding]::UTF8.GetBytes($payload)
$protected = [Security.Cryptography.ProtectedData]::Protect([byte[]]$plainBytes, $entropy, [Security.Cryptography.DataProtectionScope]::CurrentUser)
[IO.Directory]::CreateDirectory($storeDirectory) | Out-Null
[IO.File]::WriteAllBytes($storePath, $protected)
$acl = Get-Acl -LiteralPath $storeDirectory
$acl.SetAccessRuleProtection($true, $false)
$identity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$rule = [Security.AccessControl.FileSystemAccessRule]::new($identity, 'FullControl', 'ContainerInherit,ObjectInherit', 'None', 'Allow')
$acl.SetAccessRule($rule)
Set-Acl -LiteralPath $storeDirectory -AclObject $acl
$secret = $null; $payload = $null; $plainBytes = $null; $protected = $null
Write-Output "Google OAuth settings saved with Windows DPAPI (CurrentUser) at $storePath. No secret was displayed."
Write-Output 'Restart the project with .\scripts\START.ps1 -Build to load the settings.'
