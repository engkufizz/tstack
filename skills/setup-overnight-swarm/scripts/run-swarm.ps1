# Runs one overnight burn-bugs phase. Windows Task Scheduler calls this; setup-overnight-swarm copies it to <repo>\.claude\swarm\.
#   powershell -NoProfile -ExecutionPolicy Bypass -File run-swarm.ps1 -RepoPath <repo> -PromptFile <file> -JobName <name>
# One run per repository at a time: a phase that starts while the previous one is still working waits for it (up to -WaitMinutes).
param(
  [Parameter(Mandatory)][string]$RepoPath,
  [Parameter(Mandatory)][string]$PromptFile,
  [Parameter(Mandatory)][string]$JobName,
  [int]$WaitMinutes = 240
)

$logDir = Join-Path $RepoPath '.claude\swarm\logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logFile = Join-Path $logDir ('{0}_{1}.log' -f (Get-Date -Format 'yyyy-MM-dd_HH-mm'), $JobName)
function Write-Log([string]$text) { ('[{0}] {1}' -f (Get-Date -Format 's'), $text) | Out-File -FilePath $logFile -Append -Encoding utf8 }

$claudeExe = @(
  (Join-Path $env:USERPROFILE '.local\bin\claude.exe'),
  (Get-Command claude.exe -ErrorAction SilentlyContinue).Source,
  (Get-Command claude.cmd -ErrorAction SilentlyContinue).Source,
  (Join-Path $env:APPDATA 'npm\claude.cmd')
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $claudeExe) { Write-Log 'ERROR: claude CLI not found (looked for claude.exe and claude.cmd).'; exit 1 }
if (-not (Test-Path $PromptFile)) { Write-Log "ERROR: prompt file not found: $PromptFile"; exit 1 }

$sha = [Security.Cryptography.SHA1]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($RepoPath.ToLowerInvariant().TrimEnd('\')))
$mutex = New-Object Threading.Mutex($false, ('Global\claude-swarm-' + [BitConverter]::ToString($sha).Replace('-', '').Substring(0, 16)))
try { $locked = $mutex.WaitOne([TimeSpan]::FromMinutes($WaitMinutes)) } catch [Threading.AbandonedMutexException] { $locked = $true }
if (-not $locked) { Write-Log "SKIPPED: another swarm phase in this repository was still running after $WaitMinutes minutes."; exit 1 }

$exitCode = 1
try {
  Write-Log "START $JobName with $claudeExe"
  Set-Location $RepoPath
  $prompt = Get-Content -Path $PromptFile -Raw -Encoding UTF8
  $ErrorActionPreference = 'Continue'
  $prompt | & $claudeExe -p --dangerously-skip-permissions --output-format text 2>&1 |
    ForEach-Object { "$_" } | Out-File -FilePath $logFile -Append -Encoding utf8
  $exitCode = $LASTEXITCODE
} finally {
  Write-Log "END $JobName ExitCode=$exitCode"
  $mutex.ReleaseMutex()
  $mutex.Dispose()
}
exit $exitCode
