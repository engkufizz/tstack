---
name: setup-overnight-swarm
description: Schedule burn-bugs to run unattended every night in the current repository, as five daily tasks (hunt, fix wave 1, merge wave 1, fix wave 2, merge wave 2) that run the claude CLI from Windows Task Scheduler or crontab. Arguments are a start time (default 23:30), a project slug, deep, dry-run, remove.
disable-model-invocation: true
---

# Overnight bug swarm

Set up the current repository so `burn-bugs` runs by itself overnight, one phase per scheduled task. Setup runs no phase, and no run ever pushes.

Reply in the user's language. `burn-bugs` must be installed beside this skill. `SKILL` below is this skill's folder.

| Command | Does |
|---|---|
| `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL/scripts/schedule.ps1 -Action status` | Lists every `Claude-*` task with its time, next and last run |
| `... schedule.ps1 -Action install -Repo <root> [-Slug x] [-Start 23:30] [-Deep] [-DryRun]` | Copies the runner, writes the five prompt files, registers the five tasks |
| `... schedule.ps1 -Action remove -Repo <root> [-Slug x]` | Removes this repository's five tasks |
| `bash SKILL/scripts/schedule.sh status` / `install <root> [--slug x] [--start 23:30] [--deep] [--dry-run]` / `remove <root>` | The same with `crontab` on macOS and Linux |

The schedule, from start time `T`:

| Task | Time | Runs |
|---|---|---|
| `Claude-<slug>-01-Hunter` | T | `burn-bugs phase 1` |
| `Claude-<slug>-02-Swarm-Wave1` | T + 0:30 | `phase 2` |
| `Claude-<slug>-03-Merger-Wave1` | T + 3:00 | `phase 3` |
| `Claude-<slug>-04-Swarm-Wave2` | T + 3:30 | `phase 4` |
| `Claude-<slug>-05-Merger-Wave2` | T + 6:30 | `phase 5` |

Each prompt file only says "read burn-bugs' SKILL.md and run phase N". The rules live in that skill alone, so updating it updates every scheduled repository. The runner, `.claude/swarm/run-swarm.ps1` or `.sh`, pipes the prompt into `claude -p --dangerously-skip-permissions`, logs to `.claude/swarm/logs/`, and holds a lock per repository: a phase that starts while the previous one is still working waits for it instead of touching the same files.

## 1. Look

1. Find the OS, the repository root, the default branch (`main` or `master`) and the slug. The slug is the folder name with only letters, digits and dashes, unless the user gave one.
2. Check the claude CLI with `claude --version`. On Windows, npm installs it as `claude.cmd` in `%APPDATA%\npm`; the native installer puts `claude.exe` in `%USERPROFILE%\.local\bin`. If it is missing, stop and say so. It must also be signed in: the desktop app's sign-in does not carry over to the CLI. Run `claude -p "Reply with OK"`; if it prints "Not logged in", stop and ask the user to run `claude` in a terminal and sign in with `/login` once. Do not start a login yourself.
3. Find the test command, any `verify-*` scripts or skills, the project rules (`CLAUDE.md`, `AGENTS.md`, `.kiro/steering/*`) and three lanes that do not overlap, as `burn-bugs` describes.
4. Check the pieces. If `burn-bugs` is missing, stop. If `~/.claude/agents/bug-verifier.md` is missing, say that `burn-bugs` will fall back to a general agent, and offer to copy `burn-bugs/agents/bug-verifier.md` there. Check pstack the way `burn-bugs` does. If it is missing, carry on, and recommend installing it from <https://github.com/michael-denyer/pstack-claude> in the preview and in the report.
5. Run `git status --short`. Scheduled runs refuse to start on uncommitted work, so tell the user if the tree is not clean.
6. With `remove`, run the script's remove action, check with `status` that the tasks are gone, and stop. Keep `.claude/swarm/` and the git history unless the user asks.

## 2. Plan

1. Work out the five times. Read the existing tasks with `status` (or `crontab -l`).
2. If another repository's swarm overlaps those times and the user gave no start time, show it and ask once whether to move to a later window. Two swarms at once share one quota.
3. With `dry-run`, show the repository facts, the lanes, the five task names and times, the files that would change, the script's own `-DryRun` output, and any missing pstack skills. Then stop without writing anything.

## 3. Prepare the repository

1. Create `bugs-todo.md` at the root if it is missing. Never overwrite it.
2. Add `.claude/swarm/logs/` to `.gitignore` if it is not there.
3. Merge these into `permissions.deny` in `.claude/settings.json`, keeping every key and entry already there. The file must still parse as JSON.

   ```json
   "Bash(git push)", "Bash(git push *)", "Read(./.env)", "Read(./.env.*)", "Edit(./.env)", "Edit(./.env.*)"
   ```

4. Write `.claude/swarm/project.md`, which `burn-bugs` reads at every run:

   ```
   # Overnight swarm facts
   Default branch: main
   Test command: npm test
   Verify step: npm run verify-app (or: none)
   Lanes:
   - api: src/api/
   - web: src/web/
   - shared: src/lib/
   ```

5. Run the script's install action, with `-Deep` when `deep` was given.
6. Commit these files locally in one commit, "Set up overnight bug swarm", because scheduled runs stop on a dirty tree. Never push.

## 4. Check and report

1. Check that the five prompt files exist and are not empty, that the runner exists, that `.claude/settings.json` parses, and that `status` shows all five tasks `Ready` (or that `crontab -l` has the block).
2. Show a table of task name, time, prompt file, state and log folder.
3. Give the user:
   - A smoke test of the hunter: `Start-ScheduledTask -TaskName "Claude-<slug>-01-Hunter"`, then `Get-Content (Get-ChildItem .claude\swarm\logs\*.log | Sort-Object LastWriteTime | Select-Object -Last 1) -Wait`. On macOS or Linux, run the runner line from the cron block by hand.
   - How to undo it: `/setup-overnight-swarm remove`.
   - What to know. The tasks run only while the user is signed in: locking with Win + L is fine, signing out is not. Keep the PC plugged in, with sleep set to Never. Runs skip permission prompts because nobody is there to answer them, so the deny rules and `burn-bugs`' own rules are the only guard. To stop runs going past the plan's quota, turn off extra usage. In the morning, read `git log --oneline -n 20` and `git branch --no-merged` before pushing anything by hand.
   - Any missing pstack skills, with the install commands from `burn-bugs`.
