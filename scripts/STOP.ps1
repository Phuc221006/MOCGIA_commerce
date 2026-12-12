[CmdletBinding()]
param([int[]]$Ports = @(8083, 3006))
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
foreach ($port in $Ports) {
    $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($listener in $listeners) {
        $process = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
        if ($null -eq $process) { continue }
        $path = $process.Path
        $processInfo = Get-CimInstance Win32_Process -Filter "ProcessId = $($process.Id)" -ErrorAction SilentlyContinue
        $commandLine = [string]$processInfo.CommandLine
        $owned = ($path -and $path.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) -or
            ($commandLine -and $commandLine.IndexOf($root, [StringComparison]::OrdinalIgnoreCase) -ge 0)
        if ($owned) {
            Stop-Process -Id $process.Id -ErrorAction Stop
            Write-Output "Stopped project process $($process.Id) on port $port."
        }
    }
}
