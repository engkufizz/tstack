# Installs, removes or lists the five nightly burn-bugs tasks for one repository (Windows Task Scheduler).
#   schedule.ps1 -Action status                                   all Claude-* tasks with their next run
#   schedule.ps1 -Action install -Repo <path> [-Slug x] [-Start 23:30] [-Deep] [-DryRun]
#   schedule.ps1 -Action remove  -Repo <path> [-Slug x]
# install copies run-swarm.ps1 and writes the five prompt files into <repo>\.claude\swarm\, then registers the tasks.
# Each prompt tells claude to read burn-bugs' SKILL.md and run one phase, so the skill stays the only copy of the rules.
param(
  [ValidateSet('install', 'remove', 'status')][string]$Action = 'status',
  [string]$Repo = (Get-Location).Path,
  [string]$Slug,
  [string]$Start = '23:30',
  [switch]$Deep,
  [switch]$DryRun
)
$ErrorActionPreference = 'Stop'

$Repo = (Resolve-Path $Repo).Path.TrimEnd('\')
if (-not $Slug) { $Slug = ((Split-Path $Repo -Leaf) -replace '[^A-Za-z0-9-]+', '-').Trim('-') }
$prefix = "Claude-$Slug-"
$jobs = @(
  @{ Name = '01-Hunter';       Offset = 0;   Phase = 1 },
  @{ Name = '02-Swarm-Wave1';  Offset = 30;  Phase = 2 },
  @{ Name = '03-Merger-Wave1'; Offset = 180; Phase = 3 },
  @{ Name = '04-Swarm-Wave2';  Offset = 210; Phase = 4 },
  @{ Name = '05-Merger-Wave2'; Offset = 390; Phase = 5 }
)

function Get-SwarmTasks([string]$pattern) {
  Get-ScheduledTask -TaskName $pattern -ErrorAction SilentlyContinue | ForEach-Object {
    $info = $_ | Get-ScheduledTaskInfo
    [pscustomobject]@{
      TaskName = $_.TaskName
      State    = "$($_.State)"
      Time     = ($_.Triggers | ForEach-Object { ([datetime]$_.StartBoundary).ToString('HH:mm') }) -join ','
      NextRun  = $info.NextRunTime
      LastRun  = $info.LastRunTime
      Result   = $info.LastTaskResult
    }
  }
}

if ($Action -eq 'status') { Get-SwarmTasks 'Claude-*' | Format-Table -AutoSize; exit 0 }

if ($Action -eq 'remove') {
  $found = @(Get-ScheduledTask -TaskName "$prefix*" -ErrorAction SilentlyContinue)
  if (-not $found) { "No tasks named $prefix*."; exit 0 }
  foreach ($t in $found) {
    if ($DryRun) { "Would remove $($t.TaskName)" } else { Unregister-ScheduledTask -TaskName $t.TaskName -Confirm:$false; "Removed $($t.TaskName)" }
  }
  exit 0
}

# install
$burnBugs = Join-Path (Split-Path (Split-Path $PSScriptRoot)) 'burn-bugs\SKILL.md'
if (-not (Test-Path $burnBugs)) { throw "burn-bugs is not installed beside this skill: $burnBugs" }
$burnBugs = $burnBugs -replace '\\', '/'
try { $t0 = [datetime]::ParseExact($Start, 'HH:mm', $null) } catch { throw "Start must be HH:mm, got '$Start'" }

$swarm = Join-Path $Repo '.claude\swarm'
$runner = Join-Path $swarm 'run-swarm.ps1'
$flags = if ($Deep) { ' deep' } else { '' }
$plan = foreach ($j in $jobs) {
  $prompt = @"
Read $burnBugs in full and run it with the arguments: phase $($j.Phase)$flags

This is an unattended overnight run in $Repo, started by Windows Task Scheduler as task $prefix$($j.Name). Nobody can answer questions: never ask or wait; log the problem, skip that item and report it. Never run git push.
"@
  [pscustomobject]@{
    TaskName   = $prefix + $j.Name
    Time       = $t0.AddMinutes($j.Offset).ToString('HH:mm')
    PromptFile = Join-Path $swarm "prompts\0$($j.Phase)-$($j.Name.Substring(3).ToLower()).txt"
    Prompt     = $prompt
  }
}

$settings = New-ScheduledTaskSettingsSet -WakeToRun -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Hours 8)
foreach ($p in $plan) {
  $taskArgs = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$runner`" -RepoPath `"$Repo`" -PromptFile `"$($p.PromptFile)`" -JobName `"$($p.TaskName.Substring($prefix.Length))`""
  $taskAction = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $taskArgs -WorkingDirectory $Repo
  $trigger = New-ScheduledTaskTrigger -Daily -At $p.Time
  if ($DryRun) { continue }
  New-Item -ItemType Directory -Force -Path (Split-Path $p.PromptFile), (Join-Path $swarm 'logs') | Out-Null
  Copy-Item (Join-Path $PSScriptRoot 'run-swarm.ps1') $runner -Force
  [IO.File]::WriteAllText($p.PromptFile, $p.Prompt, (New-Object Text.UTF8Encoding($false)))
  Register-ScheduledTask -TaskName $p.TaskName -Action $taskAction -Trigger $trigger -Settings $settings `
    -Description "burn-bugs nightly phase for $Repo (setup-overnight-swarm)" -Force | Out-Null
}

if ($DryRun) {
  "Dry run: nothing written or registered. Runner would go to $runner"
  $plan | Select-Object TaskName, Time, PromptFile | Format-Table -AutoSize
  "Prompt for $($plan[0].TaskName):"
  $plan[0].Prompt
} else {
  Get-SwarmTasks "$prefix*" | Format-Table -AutoSize
}
