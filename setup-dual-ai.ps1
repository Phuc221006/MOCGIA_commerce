[CmdletBinding()]
param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

function Backup-File {
    param([string]$Path)
    if (Test-Path $Path) {
        $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
        Copy-Item $Path "$Path.backup-$timestamp"
    }
}

function Add-MarkedBlock {
    param(
        [string]$TargetPath,
        [string]$Marker,
        [string]$Block
    )
    $existing = if (Test-Path $TargetPath) { Get-Content $TargetPath -Raw } else { "" }
    if ($existing.Contains($Marker)) {
        Write-Host "Da co cau hinh trong $TargetPath"
        return
    }
    Backup-File $TargetPath
    $separator = if ($existing.Length -gt 0 -and -not $existing.EndsWith("`n")) { "`r`n`r`n" } else { "`r`n" }
    [System.IO.File]::AppendAllText($TargetPath, $separator + $Block.Trim() + "`r`n")
}

$resolvedRoot = (Resolve-Path $RepoRoot).Path
$serverPath = Join-Path $resolvedRoot "coordination\hub\server.py"
$databasePath = Join-Path $resolvedRoot ".coordination\coordination.db"
$agentsDirectory = Join-Path $resolvedRoot ".agents"
$codexDirectory = Join-Path $resolvedRoot ".codex"

if (-not (Test-Path $serverPath)) {
    throw "Khong tim thay coordination\hub\server.py. Hay giai nen bo cai vao goc repo truoc."
}
if (-not (Test-Path $agentsDirectory)) {
    New-Item -ItemType Directory -Path $agentsDirectory | Out-Null
}
if (-not (Test-Path $codexDirectory)) {
    New-Item -ItemType Directory -Path $codexDirectory | Out-Null
}

$pythonCommand = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCommand) {
    throw "Khong tim thay python trong PATH. Cai Python 3.10+ va chay lai script."
}
$pythonPath = $pythonCommand.Source

$antigravityConfigPath = Join-Path $agentsDirectory "mcp_config.json"
$antigravityConfig = if (Test-Path $antigravityConfigPath) {
    Get-Content $antigravityConfigPath -Raw | ConvertFrom-Json
} else {
    [PSCustomObject]@{}
}
if (-not $antigravityConfig.PSObject.Properties["mcpServers"]) {
    $antigravityConfig | Add-Member -NotePropertyName "mcpServers" -NotePropertyValue ([PSCustomObject]@{})
}
$antigravityServer = [PSCustomObject]@{
    command = $pythonPath
    args = @($serverPath)
    cwd = $resolvedRoot
    env = [PSCustomObject]@{
        COORDINATION_CLIENT_ID = "antigravity"
        COORDINATION_DB_PATH = $databasePath
    }
}
$existingAntigravityServer = $antigravityConfig.mcpServers.PSObject.Properties["mocgia-coordination"]
if ($existingAntigravityServer) {
    Backup-File $antigravityConfigPath
    $existingAntigravityServer.Value = $antigravityServer
} else {
    $antigravityConfig.mcpServers | Add-Member -NotePropertyName "mocgia-coordination" -NotePropertyValue $antigravityServer
}
$antigravityConfig | ConvertTo-Json -Depth 10 | Set-Content $antigravityConfigPath -Encoding UTF8

$escapedPython = $pythonPath.Replace("\", "\\").Replace('"', '\"')
$escapedServer = $serverPath.Replace("\", "\\").Replace('"', '\"')
$escapedRoot = $resolvedRoot.Replace("\", "\\").Replace('"', '\"')
$escapedDatabase = $databasePath.Replace("\", "\\").Replace('"', '\"')
$codexBlock = @"
# DUAL_AI_COORDINATION_MCP
[mcp_servers.mocgia_coordination]
command = "$escapedPython"
args = ["$escapedServer"]
cwd = "$escapedRoot"
enabled = true

[mcp_servers.mocgia_coordination.env]
COORDINATION_CLIENT_ID = "codex"
COORDINATION_DB_PATH = "$escapedDatabase"
"@
Add-MarkedBlock (Join-Path $codexDirectory "config.toml") "# DUAL_AI_COORDINATION_MCP" $codexBlock

$agentsSnippet = Get-Content (Join-Path $resolvedRoot "AGENTS.coordination-snippet.md") -Raw
Add-MarkedBlock (Join-Path $resolvedRoot "AGENTS.md") "<!-- DUAL_AI_COORDINATION_START -->" $agentsSnippet

$gitignoreSnippet = Get-Content (Join-Path $resolvedRoot ".gitignore.coordination-snippet") -Raw
Add-MarkedBlock (Join-Path $resolvedRoot ".gitignore") "# Dual-AI Coordination Hub runtime data" $gitignoreSnippet

Push-Location $resolvedRoot
try {
    & $pythonPath -m unittest discover "coordination\hub\tests" -v
    if ($LASTEXITCODE -ne 0) {
        throw "Coordination Hub tests failed."
    }
} finally {
    Pop-Location
}

Write-Host ""
Write-Host "Da cau hinh Coordination Hub cho Codex va Antigravity."
Write-Host "Khoi dong lai ca hai cong cu tu goc repo."
Write-Host "Codex: codex mcp list"
Write-Host "Antigravity: mo /mcp va kiem tra mocgia-coordination"
