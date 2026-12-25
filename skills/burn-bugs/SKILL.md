---
name: burn-bugs
description: Find, fix, verify and merge real bugs in the current repository, in two waves of up to three parallel workers, with pstack and the bug-verifier subagent. Commits stay local and nothing is pushed. Run it by hand before a quota reset, or let setup-overnight-swarm schedule it. Arguments are deep, loop, phase 1-5.
disable-model-invocation: true
---

# Burn bugs

Turn spare quota into merged bug fixes. One pass finds up to six real bugs, fixes them in two waves of up to three parallel workers, checks each fix adversarially, and merges the ones that pass into the default branch. Everything stays on this machine: **never run `git push`**.

Reply in the user's language. A scheduled run (from `setup-overnight-swarm`) has nobody to answer, so never ask and never wait: log the problem, skip that item and carry on.

## Arguments

| Argument | Effect |
|---|---|
| (none) | One full pass: phases 1-5, up to six bugs |
| `deep` | Also run `thermos` on every fix branch |
| `loop` | After phase 5, start again at phase 1 while bugs remain or the hunt finds more, until the queue is empty or usage runs out |
| `phase N` | Pre-flight, then only phase N (1-5). The overnight schedule uses this |

## Rules for every phase

- Work in the repository root on the default branch (`main` or `master`). The coordinator never runs in a worktree.
- Never `git push`. Never touch `.env*`, credentials, `data/` or other runtime data. Only the coordinator edits `bugs-todo.md`.
- Never destroy work this run did not make. Before a checkout or `git reset --hard`, the working tree must hold no changes except this run's own.
- Temp files, scratch databases, worktrees and the decision log go in `<temp>/burn-bugs/<repo-name>/`, where `<temp>` is `$env:TEMP` on Windows and `$TMPDIR` or `/tmp` elsewhere. Never inside the repository.
- Keep the main context small (`principle-guard-the-context-window`): subagents explore, fix and verify, and only short reports come back.
- Run the phases in order without stopping to ask. Print `=== PHASE N COMPLETE ===` after each one, and one line after each bug: `[BUG-007] MERGED`, `SKIPPED`, `ROLLED BACK` or `REJECTED`, with the reason.
- Commit each merged bug at once, so a run cut off by the usage limit loses no finished work and the next run picks up where this one stopped (`principle-make-operations-idempotent`).
- If a safety check blocks `git branch -d`, a worktree removal or a file deletion, do not retry it in a loop. List it under **Manual cleanup** in the report and continue.
- Log every decision as one TSV row (date, phase, bug, decision, why, evidence, result) in `<temp>/burn-bugs/<repo-name>/decisions.tsv`, as `show-me-your-work` describes.

## pstack

pstack is a Claude Code plugin. Its skills show as `pstack:<name>` and its delegate agent as `pstack:poteto-agent`. It is installed if your skill list has `pstack:poteto-mode`, or a file ending in `skills/poteto-mode/SKILL.md` exists under `~/.claude/plugins/`. Copies in `~/.claude/skills/<name>` or `.claude/skills/<name>` count too.

This skill uses `poteto-mode`, `swarm`, `tdd`, `deslop`, `recall`, `how`, `why`, `blast-radius`, `interrogate`, `thermos`, `show-me-your-work` and `correct`, plus the principles `guard-the-context-window`, `fix-root-causes`, `attack-the-premise`, `separate-before-serializing-shared-state`, `sequence-verifiable-units`, `make-operations-idempotent`, `test-behavior-not-implementation`, `prove-it-works`, `laziness-protocol` and `boundary-discipline`.

Read `poteto-mode`'s SKILL.md once at the start and work in its style. Where it and this skill differ, this skill's phases and safety rules win.

If pstack or one of these skills is missing, do not fail. Follow the rule as this skill states it, and at the end tell the user what was missing and how to get it from <https://github.com/michael-denyer/pstack-claude>:

```
/plugin marketplace add michael-denyer/pstack-claude
/plugin install pstack@pstack-claude
```

## Pre-flight

1. Read the project rules: `CLAUDE.md`, `AGENTS.md`, `.kiro/steering/*`, and `.claude/swarm/project.md` when `setup-overnight-swarm` wrote one. It names the test command, the verify step and the lanes.
2. Check pstack (above) and the verifier, `~/.claude/agents/bug-verifier.md` or `.claude/agents/bug-verifier.md`. If the verifier is missing, use a `general-purpose` agent and give it the instructions in [agents/bug-verifier.md](agents/bug-verifier.md).
3. Run `git status --short`. If something is uncommitted that this skill did not make, stop: report it and change nothing. Otherwise check out the default branch.
4. Run `git log -n 10 --oneline` and `git branch --no-merged` to see what earlier runs merged and which `fix/*` branches are waiting (`recall`). Leave waiting branches alone: phase 1 skips their bugs and the next merge phase handles them.
5. Find the test command (from project.md, `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod` and so on) and any `verify-*` script or skill.

## Lanes

Use three directory lanes that do not overlap, so parallel workers never edit the same files (`principle-separate-before-serializing-shared-state`). Take them from project.md, `CLAUDE.md` or `AGENTS.md`. Otherwise choose three independent module folders from the layout and name them in the report. Every bug belongs to exactly one lane.

## Phase 1: Hunt

1. Read `bugs-todo.md` at the repository root (create it if missing) and count the open `[ ]` entries.
2. Six or more are open: log "queue full (N open)" and go to phase 2.
3. Otherwise spawn read-only subagents, one per lane, that use `how` and `why` to find real defects: unhandled errors, edge cases, validation gaps, auth or role mistakes, state that drifts out of sync, races and broken invariants. A suspicion is not a bug. Each one needs steps that show it.
4. Append bugs until six are open, numbering on from the highest ID in the file:

   ```
   [ ] [BUG-007] Short title
   Lane: api
   Target files: src/api/orders.ts
   Reproduction / Acceptance criteria: the steps, then what should happen instead
   ```

5. Commit `bugs-todo.md` on the default branch.

## Phases 2 and 4: Fix one wave

Phase 4 first runs the tests on the default branch. If wave 1 left them red, stop and write the report instead of branching off a broken base.

1. Pick at most one open bug per lane that has no `fix/*` branch yet (`git branch -a`), up to three. If there are none, the phase is done.
2. Run the test suite on the default branch for a baseline. Note tests that already fail, so no worker is blamed for them.
3. For each bug, run `git worktree add <temp>/burn-bugs/<repo-name>/bug-007 -b fix/bug-007-<slug> <default-branch>`. Link the dependency folders the tests need (`node_modules`, `.venv`): a junction on Windows (`New-Item -ItemType Junction`), a symlink elsewhere.
4. Spawn the workers **in one message, in the foreground**. Several `Agent` calls in one message run in parallel, and a background worker can outlive an unattended `claude -p` run. Use `subagent_type: "pstack:poteto-agent"` when pstack is installed, otherwise `general-purpose`. Take the model from the `swarm workers` line of `~/.claude/pstack-models.md`, and leave `model` out for `inherit-parent`. Each brief stands alone: see [Worker brief](#worker-brief).
5. When all workers are back, verify every new branch ([Verify](#verify)). A rejected branch goes back to its worker once with the verifier's findings, then is verified again.
6. Remove the worktrees with `git worktree remove --force`, then `git worktree prune`. Do not merge in this phase.

### Worker brief

Give each worker the bug entry, its lane and files, its worktree path and branch, the test command and the verify step, with these rules:

- Read `poteto-mode`'s SKILL.md before any work. Give its absolute path; `pstack:poteto-agent` finds it by itself.
- Fix the root cause where it starts (`principle-fix-root-causes`). If two fixes that share a premise fail the same check, test the premise before a third (`principle-attack-the-premise`). Make the smallest change that solves it (`principle-laziness-protocol`) and validate only at system boundaries (`principle-boundary-discipline`).
- Follow `tdd`: first write a focused regression test in the repository's own style, such as `test/bugfix-007.test.ts`, that checks behaviour a user can see (`principle-test-behavior-not-implementation`). Show that it fails before the fix and passes after.
- Edit only files in the lane plus that test. Never `.env*`, credentials, `data/`, runtime data or `bugs-todo.md`.
- Run `deslop` over the diff.
- Run the full test suite and the verify step, with any temp files in the OS temp folder (`principle-prove-it-works`).
- Commit to the branch, never push, and report `PASS`, `ISSUES` or `BLOCKED` with the test output.

## Verify

Run the `bug-verifier` subagent on each fix branch with the branch name, its bug entry and its lane. Add `blast-radius` (what else the change could break) and `interrogate` (try to break the fix). Add `thermos` when `deep` is set or the diff touches auth, security, data or concurrency. A branch passes only on an `APPROVED` verdict backed by fresh test output.

## Phases 3 and 5: Merge

Take every unmerged `fix/*` branch (`git branch --no-merged <default-branch>`) one at a time (`principle-sequence-verifiable-units`):

1. Verify it, unless this run already approved it. If it is rejected, keep the branch, log why and print `REJECTED`.
2. Save `git rev-parse HEAD`, then `git merge --no-ff <branch>`. On a conflict, `git merge --abort`, keep the branch and print `SKIPPED`.
3. Run the full test suite and the verify step.
4. Green: mark the bug `[x]` in `bugs-todo.md`, commit it, `git branch -d <branch>`, `git worktree prune`, and print `MERGED`.
5. Red: `git reset --hard <saved HEAD>`, keep the branch, and print `ROLLED BACK`.

After phase 5 with `loop`, go back to phase 1 if bugs remain or the hunt can find more. Otherwise write the report.

## Report

A table of bug, lane, wave, status, branch and test result. Under it:

- the path to `decisions.tsv`
- **Manual cleanup**: branches and folders the run could not delete
- mistakes that keep recurring and deserve a lint or rule (`correct`), as suggestions only: change no rules or lints
- any missing pstack skills, with the install commands
- one line confirming that nothing was pushed

A `phase N` run reports only that phase's rows.
