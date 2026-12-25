# setup-overnight-swarm

Make [burn-bugs](../burn-bugs/README.md) run by itself every night in a
repository. It registers five daily tasks with Windows Task Scheduler, or
`crontab` on macOS and Linux, one phase each, so the work spreads across the
night while you sleep.

## Before you start

- `burn-bugs` installed beside this skill, and preferably pstack and the
  `bug-verifier` agent (see the burn-bugs README).
- The `claude` command-line tool, **signed in**. The desktop app's sign-in
  does not carry over, so open a terminal once and run:

  ```
  claude
  ```

  Then type `/login` and finish signing in.
- A clean working tree in the repository.

## How to use it

Open Claude Code in the repository and type one of these:

| Command | Does |
|---|---|
| `/setup-overnight-swarm dry-run` | Shows everything it would set up, and changes nothing. Start here |
| `/setup-overnight-swarm` | Sets it up, starting at 23:30 |
| `/setup-overnight-swarm 01:00` | Sets it up with another start time |
| `/setup-overnight-swarm deep` | Every night's fixes also get the full `thermos` review |
| `/setup-overnight-swarm remove` | Removes this repository's tasks, and keeps your files and history |

## The schedule

With the default start of 23:30:

| Time | Task | Phase |
|---|---|---|
| 23:30 | `Claude-<repo>-01-Hunter` | Find bugs |
| 00:00 | `Claude-<repo>-02-Swarm-Wave1` | Fix the first three |
| 02:30 | `Claude-<repo>-03-Merger-Wave1` | Verify and merge them |
| 03:00 | `Claude-<repo>-04-Swarm-Wave2` | Fix the next three |
| 06:00 | `Claude-<repo>-05-Merger-Wave2` | Verify and merge them |

If one phase is still running when the next one is due, the next one waits for
it. Two phases never work on the same repository at once.

## What it changes in the repository

- `bugs-todo.md`, created if missing.
- `.gitignore`, which gets `.claude/swarm/logs/`.
- `.claude/settings.json`, which gets deny rules for `git push` and for reading
  or editing `.env` files. Your existing settings are kept.
- `.claude/swarm/`, which holds `project.md` (test command and lanes), the five
  prompt files, the runner script and the logs.

These are committed locally in one commit, and nothing is pushed.

## Every morning

```
git log --oneline -n 20
git branch --no-merged
```

Read what was merged, then push yourself if you are happy. The night's logs are
in `.claude/swarm/logs/`.

To test the first task now instead of waiting for the night (Windows):

```powershell
Start-ScheduledTask -TaskName "Claude-<repo>-01-Hunter"
```

## Good to know

- The tasks run only while you are signed in to Windows. Locking with
  Win + L is fine; signing out is not.
- Keep the PC plugged in, with sleep set to Never.
- Overnight runs skip permission prompts, because nobody is there to approve
  them. The deny rules and burn-bugs' own rules are the guard.
- If you do not want runs to go past your plan's quota, turn off extra usage
  in your Claude settings.
- To see every scheduled swarm on the PC:

  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File $HOME\.claude\skills\setup-overnight-swarm\scripts\schedule.ps1 -Action status
  ```
